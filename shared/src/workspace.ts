import { z } from "zod";

export const workspaceRoleSchema = z.enum(["admin", "member"]);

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

export type WorkspaceRole = z.infer<typeof workspaceRoleSchema>;
export type WorkspaceNameInput = z.infer<typeof workspaceNameSchema>;
export type Workspace = z.infer<typeof workspaceSchema>;
