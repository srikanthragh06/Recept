import { createdInviteSchema, type InviteInput } from "@recept/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateInvite(slug: string) {
    const queryClient = useQueryClient();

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
        // the new link joins the pending list; the pop-up does not wait for that
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["invites", slug] });
        },
    });
}
