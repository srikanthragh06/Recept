import { z } from "zod";
import { userSchema } from "./auth.js";

// the roles a member can have
export const workspaceRoleSchema = z.enum(["admin", "member"]);

// a higher number can do everything a lower one can
const ROLE_LEVELS: Record<WorkspaceRole, number> = {
    member: 10,
    admin: 20,
};

// does this role have at least the access of the minimum role?
export function hasRole(userRole: WorkspaceRole, minimumRole: WorkspaceRole) {
    return ROLE_LEVELS[userRole] >= ROLE_LEVELS[minimumRole];
}

// what the frontend sends to create or rename a workspace
export const workspaceNameSchema = z.object({
    name: z.string().trim().min(1).max(100),
});

// one of the logged-in user's workspaces, as GET /workspaces returns it
export const workspaceSchema = z.object({
    name: z.string(),
    slug: z.string(),
    role: workspaceRoleSchema,
});

// what the frontend sends to change a member's role
export const memberRoleSchema = z.object({
    role: workspaceRoleSchema,
});

// one member of a workspace, as GET /workspaces/:slug/members returns it
export const memberSchema = userSchema.extend({
    role: workspaceRoleSchema,
});

export type MemberRoleInput = z.infer<typeof memberRoleSchema>;
export type Member = z.infer<typeof memberSchema>;
export type WorkspaceRole = z.infer<typeof workspaceRoleSchema>;
export type WorkspaceNameInput = z.infer<typeof workspaceNameSchema>;
export type Workspace = z.infer<typeof workspaceSchema>;
