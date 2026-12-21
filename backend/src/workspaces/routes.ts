import {
    memberRoleSchema,
    workspaceNameSchema,
    type Member,
    type Workspace,
} from "@recept/shared";
import { Hono } from "hono";
import { sql } from "kysely";
import { z } from "zod";
import { requireAuth } from "../auth/middleware.ts";
import { db } from "../db/index.ts";
import { revokeInvitesCreatedBy } from "../invites/revoke.ts";
import { validateJson } from "../lib/validate.ts";
import { lockWorkspaceAndGetRole } from "./lock.ts";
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
    const newSlug = await db.transaction().execute(async (trx) => {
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

    return c.json({ slug: newSlug }, 201);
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

// the current members of a workspace, oldest first
workspaceRouter.get("/:slug/members", requireAuth, requireRole("member"), async (c) => {
    // find everyone still in this workspace
    // select users.id, users.email, users.name, users.avatar_url as avatarUrl, memberships.role
    // from memberships
    // inner join users on users.id = memberships.user_id
    // where memberships.workspace_id = ? and memberships.removed_at is null
    // order by memberships.created_at
    const members = await db
        .selectFrom("memberships")
        .innerJoin("users", "users.id", "memberships.user_id")
        .select([
            "users.id",
            "users.email",
            "users.name",
            "users.avatar_url as avatarUrl",
            "memberships.role",
        ])
        .where("memberships.workspace_id", "=", c.get("membership").workspaceId)
        .where("memberships.removed_at", "is", null)
        .orderBy("memberships.created_at")
        .execute();
    return c.json<Member[]>(members);
});

// changes another member's role
workspaceRouter.patch(
    "/:slug/members/:userId",
    requireAuth,
    requireRole("admin"),
    validateJson(memberRoleSchema),
    async (c) => {
        const { role } = c.req.valid("json");
        const { workspaceId } = c.get("membership");
        const callerId = c.get("user").id;

        // lower case, so an admin's own id can't slip past the check below
        const memberId = c.req.param("userId").toLowerCase();

        // anything that isn't an id matches nobody
        if (!z.uuid().safeParse(memberId).success) {
            return c.json({ message: "Member not found" }, 404);
        }

        // admins can't change themselves, so one admin always remains
        if (memberId === callerId) {
            return c.json({ message: "You can't change your own membership" }, 400);
        }

        // check the caller and save the change together
        const outcome = await db.transaction().execute(async (trx) => {
            // the caller must still be an admin
            const callerRole = await lockWorkspaceAndGetRole(trx, workspaceId, callerId);
            if (callerRole !== "admin") {
                return "forbidden";
            }

            // save the new role
            // update memberships set role = ?
            // where workspace_id = ? and user_id = ? and removed_at is null
            // returning user_id
            const changedMember = await trx
                .updateTable("memberships")
                .set({ role })
                .where("workspace_id", "=", workspaceId)
                .where("user_id", "=", memberId)
                .where("removed_at", "is", null)
                .returning("user_id")
                .executeTakeFirst();
            if (!changedMember) {
                return "notFound";
            }

            // a demoted admin's links stop working
            if (role !== "admin") {
                await revokeInvitesCreatedBy(trx, workspaceId, memberId);
            }
            return "done";
        });

        // answer with how it went
        if (outcome === "forbidden") {
            return c.json({ message: "You don't have access to do this" }, 403);
        }
        if (outcome === "notFound") {
            return c.json({ message: "Member not found" }, 404);
        }
        return c.body(null, 204);
    },
);

// removes another member; their row stays
workspaceRouter.delete("/:slug/members/:userId", requireAuth, requireRole("admin"), async (c) => {
    const { workspaceId } = c.get("membership");
    const callerId = c.get("user").id;

    // lower case, so an admin's own id can't slip past the check below
    const memberId = c.req.param("userId").toLowerCase();

    // anything that isn't an id matches nobody
    if (!z.uuid().safeParse(memberId).success) {
        return c.json({ message: "Member not found" }, 404);
    }

    // admins leave with /leave instead
    if (memberId === callerId) {
        return c.json({ message: "You can't change your own membership" }, 400);
    }

    // remove them and revoke their links together
    const outcome = await db.transaction().execute(async (trx) => {
        // the caller must still be an admin
        const callerRole = await lockWorkspaceAndGetRole(trx, workspaceId, callerId);
        if (callerRole !== "admin") {
            return "forbidden";
        }

        // mark them as removed, on the database clock that also dates invites
        // update memberships set removed_at = clock_timestamp()
        // where workspace_id = ? and user_id = ? and removed_at is null
        // returning user_id
        const removedMember = await trx
            .updateTable("memberships")
            .set({ removed_at: sql<Date>`clock_timestamp()` })
            .where("workspace_id", "=", workspaceId)
            .where("user_id", "=", memberId)
            .where("removed_at", "is", null)
            .returning("user_id")
            .executeTakeFirst();
        if (!removedMember) {
            return "notFound";
        }

        // their links stop working too
        await revokeInvitesCreatedBy(trx, workspaceId, memberId);
        return "done";
    });

    // answer with how it went
    if (outcome === "forbidden") {
        return c.json({ message: "You don't have access to do this" }, 403);
    }
    if (outcome === "notFound") {
        return c.json({ message: "Member not found" }, 404);
    }
    return c.body(null, 204);
});

// the logged-in user leaves; their row stays
workspaceRouter.post("/:slug/leave", requireAuth, requireRole("member"), async (c) => {
    const { workspaceId } = c.get("membership");
    const userId = c.get("user").id;

    // leave and revoke their links together
    const outcome = await db.transaction().execute(async (trx) => {
        // they may have been removed while waiting
        const currentRole = await lockWorkspaceAndGetRole(trx, workspaceId, userId);
        if (!currentRole) {
            return "notFound";
        }

        // an admin can only leave if there is another one
        if (currentRole === "admin") {
            // select user_id from memberships
            // where workspace_id = ? and user_id != ? and role = 'admin' and removed_at is null
            // limit 1
            const otherAdmin = await trx
                .selectFrom("memberships")
                .select("user_id")
                .where("workspace_id", "=", workspaceId)
                .where("user_id", "!=", userId)
                .where("role", "=", "admin")
                .where("removed_at", "is", null)
                .limit(1)
                .executeTakeFirst();
            if (!otherAdmin) {
                return "onlyAdmin";
            }
        }

        // mark them as gone
        // update memberships set removed_at = clock_timestamp()
        // where workspace_id = ? and user_id = ?
        await trx
            .updateTable("memberships")
            .set({ removed_at: sql<Date>`clock_timestamp()` })
            .where("workspace_id", "=", workspaceId)
            .where("user_id", "=", userId)
            .execute();

        // their links stop working too
        await revokeInvitesCreatedBy(trx, workspaceId, userId);
        return "done";
    });

    // answer with how it went
    if (outcome === "notFound") {
        return c.json({ message: "Workspace not found" }, 404);
    }
    if (outcome === "onlyAdmin") {
        return c.json({ message: "Make someone else an admin before you leave" }, 409);
    }
    return c.body(null, 204);
});
