import { hasRole, type User, type WorkspaceRole } from "@recept/shared";
import { defineMiddleware } from "hono/handler";
import { db } from "../db/index.ts";

type Membership = { workspaceId: string; role: WorkspaceRole };

// use after requireAuth: lets through members of the :slug workspace with at least this role
export function requireRole(minimumRole: WorkspaceRole) {
    return defineMiddleware<{ Variables: { user: User; membership: Membership } }>(async (c, next) => {
        // find this user's place in the workspace named in the URL
        // select workspaces.id as workspaceId, memberships.role
        // from memberships
        // inner join workspaces on workspaces.id = memberships.workspace_id
        // where workspaces.slug = ? and memberships.user_id = ? and memberships.removed_at is null
        const membership = await db
            .selectFrom("memberships")
            .innerJoin("workspaces", "workspaces.id", "memberships.workspace_id")
            .select(["workspaces.id as workspaceId", "memberships.role"])
            .where("workspaces.slug", "=", c.req.param("slug")!)
            .where("memberships.user_id", "=", c.get("user").id)
            .where("memberships.removed_at", "is", null)
            .executeTakeFirst();

        // same answer for a missing workspace, so outsiders can't tell which exist
        if (!membership) {
            return c.json({ message: "Workspace not found" }, 404);
        }

        // a member, but without enough access
        if (!hasRole(membership.role, minimumRole)) {
            return c.json({ message: "You don't have access to do this" }, 403);
        }

        // hand the membership to the route
        c.set("membership", membership);
        await next();
    });
}
