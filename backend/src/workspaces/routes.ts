import { workspaceNameSchema, type Workspace } from "@recept/shared";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware.ts";
import { db } from "../db/index.ts";
import { validateJson } from "../lib/validate.ts";
import { requireAdmin, requireMembership } from "./middleware.ts";
import { slugFromName, slugWithSuffix } from "./slug.ts";

export const workspaceRouter = new Hono();

// the logged-in user's workspaces, oldest membership first
workspaceRouter.get("/", requireAuth, async (c) => {
    const workspaces = await db
        .selectFrom("memberships")
        .innerJoin("workspaces", "workspaces.id", "memberships.workspace_id")
        .select(["workspaces.name", "workspaces.slug", "memberships.role"])
        .where("memberships.user_id", "=", c.get("user").id)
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
        let newWorkspace = await trx
            .insertInto("workspaces")
            .values({ name, slug: plainSlug })
            .onConflict((conflict) => conflict.column("slug").doNothing())
            .returning(["id", "slug"])
            .executeTakeFirst();

        // taken, so add a random ending
        if (!newWorkspace) {
            newWorkspace = await trx
                .insertInto("workspaces")
                .values({ name, slug: slugWithSuffix(plainSlug) })
                .returning(["id", "slug"])
                .executeTakeFirstOrThrow();
        }

        // the creator is the admin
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
    requireMembership,
    requireAdmin,
    validateJson(workspaceNameSchema),
    async (c) => {
        const { name } = c.req.valid("json");
        await db
            .updateTable("workspaces")
            .set({ name })
            .where("id", "=", c.get("membership").workspaceId)
            .execute();
        return c.body(null, 204);
    },
);
