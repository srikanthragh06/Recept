import { workspaceNameSchema, type Workspace } from "@recept/shared";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware.ts";
import { db } from "../db/index.ts";
import { validateJson } from "../lib/validate.ts";
import { requireRole } from "./middleware.ts";
import { slugFromName, slugWithSuffix } from "./slug.ts";

export const workspaceRouter = new Hono();

// the logged-in user's workspaces, oldest membership first
workspaceRouter.get("/", requireAuth, async (c) => {
    // find the workspaces this user belongs to
    // select workspaces.name, workspaces.slug, memberships.role
    // from memberships
    // inner join workspaces on workspaces.id = memberships.workspace_id
    // where memberships.user_id = ? and memberships.removed_at is null
    // order by memberships.created_at
    const workspaces = await db
        .selectFrom("memberships")
        .innerJoin("workspaces", "workspaces.id", "memberships.workspace_id")
        .select(["workspaces.name", "workspaces.slug", "memberships.role"])
        .where("memberships.user_id", "=", c.get("user").id)
        .where("memberships.removed_at", "is", null)
        .orderBy("memberships.created_at")
        .execute();
    return c.json<Workspace[]>(workspaces);
});

// creates a workspace with the user as its admin
workspaceRouter.post("/", requireAuth, validateJson(workspaceNameSchema), async (c) => {
    const { name } = c.req.valid("json");
    const userId = c.get("user").id;

    // save the workspace and its first admin together, or neither
    const slug = await db.transaction().execute(async (trx) => {
        const plainSlug = slugFromName(name);

        // try the plain slug; nothing comes back if it is taken
        // insert into workspaces (name, slug)
        // values (?, ?)
        // on conflict (slug) do nothing
        // returning id, slug
        let newWorkspace = await trx
            .insertInto("workspaces")
            .values({ name, slug: plainSlug })
            .onConflict((conflict) => conflict.column("slug").doNothing())
            .returning(["id", "slug"])
            .executeTakeFirst();

        // taken, so add a random ending
        if (!newWorkspace) {
            // insert into workspaces (name, slug)
            // values (?, ?)
            // returning id, slug
            newWorkspace = await trx
                .insertInto("workspaces")
                .values({ name, slug: slugWithSuffix(plainSlug) })
                .returning(["id", "slug"])
                .executeTakeFirstOrThrow();
        }

        // the creator is the admin
        // insert into memberships (workspace_id, user_id, role)
        // values (?, ?, 'admin')
        await trx
            .insertInto("memberships")
            .values({ workspace_id: newWorkspace.id, user_id: userId, role: "admin" })
            .execute();
        return newWorkspace.slug;
    });

    return c.json({ slug }, 201);
});

// renames a workspace; the slug stays, so links keep working
workspaceRouter.patch(
    "/:slug",
    requireAuth,
    requireRole("admin"),
    validateJson(workspaceNameSchema),
    async (c) => {
        const { name } = c.req.valid("json");

        // save the new name
        // update workspaces
        // set name = ?
        // where id = ?
        await db
            .updateTable("workspaces")
            .set({ name })
            .where("id", "=", c.get("membership").workspaceId)
            .execute();
        return c.body(null, 204);
    },
);
