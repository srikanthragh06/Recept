import { useMutation, useQueryClient } from "@tanstack/react-query";

// remove someone else from the workspace
export function useRemoveMember(slug: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (userId: string) => {
            const response = await fetch(`/api/workspaces/${slug}/members/${userId}`, { method: "DELETE" });
            if (!response.ok) {
                throw new Error(`Could not remove the member: ${response.status}`);
            }
        },
        // load the list again, without the removed person
        onSuccess: () => {
            // the server also revoked the links they made
            queryClient.invalidateQueries({ queryKey: ["invites", slug] });
            return queryClient.invalidateQueries({ queryKey: ["members", slug] });
        },
    });
}
