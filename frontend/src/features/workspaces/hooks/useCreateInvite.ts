import { createdInviteSchema, type InviteInput } from "@recept/shared";
import { useMutation } from "@tanstack/react-query";

export function useCreateInvite(slug: string) {
    return useMutation({
        mutationFn: async (invite: InviteInput) => {
            const response = await fetch(`/api/invites/workspaces/${slug}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(invite),
            });
            if (!response.ok) {
                throw new Error(`Could not create the invite: ${response.status}`);
            }
            return createdInviteSchema.parse(await response.json());
        },
    });
}
