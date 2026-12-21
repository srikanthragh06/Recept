import type { User, WorkspaceRole } from "@recept/shared";
import { defineMiddleware } from "hono/handler";
import { db } from "../db/index.ts";

type Membership = { workspaceId: string; role: WorkspaceRole };

// use after requireAuth: lets only members of the :slug workspace through
export const requireMembership = defineMiddleware<{ Variables: { user: User; membership: Membership } }>(
    async (c, next) => {
        // find this user's place in the workspace named in the URL
        const membership = await db
            .selectFrom("memberships")
            .innerJoin("workspaces", "workspaces.id", "memberships.workspace_id")
            .select(["workspaces.id as workspaceId", "memberships.role"])
            .where("workspaces.slug", "=", c.req.param("slug")!)
            .where("memberships.user_id", "=", c.get("user").id)
            .executeTakeFirst();

        // same answer for a missing workspace, so outsiders can't tell which exist
        if (!membership) {
            return c.json({ message: "Workspace not found" }, 404);
        }

        // hand the membership to the route
        c.set("membership", membership);
        await next();
    },
);

// use after requireMembership: lets only admins through
export const requireAdmin = defineMiddleware<{ Variables: { membership: Membership } }>(async (c, next) => {
    if (c.get("membership").role !== "admin") {
        return c.json({ message: "Only admins can do this" }, 403);
    }
    await next();
});
