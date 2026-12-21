import { useMutation, useQueryClient } from "@tanstack/react-query";

// stop an unused invite link from working
export function useRevokeInvite(slug: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (inviteId: string) => {
            const response = await fetch(`/api/invites/workspaces/${slug}/${inviteId}`, { method: "DELETE" });
            if (!response.ok) {
                throw new Error(`Could not revoke the invite: ${response.status}`);
            }
        },
        // load the list again, even after a failure: the link may already be gone
        onSettled: () => {
            return queryClient.invalidateQueries({ queryKey: ["invites", slug] });
        },
    });
}
