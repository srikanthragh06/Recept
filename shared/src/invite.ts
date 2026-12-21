import { z } from "zod";
import { workspaceRoleSchema } from "./workspace.js";

// what the frontend sends to create an invite
export const inviteInputSchema = z.object({
    role: workspaceRoleSchema,
    label: z.string().trim().min(1).max(100).optional(),
});

// one pending invite, as GET /invites/workspaces/:slug returns it
export const inviteSchema = z.object({
    id: z.string(),
    label: z.string().nullable(),
    role: workspaceRoleSchema,
    expiresAt: z.string(),
});

// the new link's token, which is shown only this once
export const createdInviteSchema = z.object({
    token: z.string(),
});

// what GET /invites/:token returns: already a member, or what you would be joining
export const invitePreviewSchema = z.discriminatedUnion("joined", [
    z.object({
        joined: z.literal(true),
        slug: z.string(),
    }),
    z.object({
        joined: z.literal(false),
        workspaceName: z.string(),
        inviterName: z.string(),
        role: workspaceRoleSchema,
    }),
]);

export type InviteInput = z.infer<typeof inviteInputSchema>;
export type Invite = z.infer<typeof inviteSchema>;
export type CreatedInvite = z.infer<typeof createdInviteSchema>;
export type InvitePreview = z.infer<typeof invitePreviewSchema>;
