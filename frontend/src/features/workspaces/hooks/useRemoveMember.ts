import { useMutation, useQueryClient } from "@tanstack/react-query";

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
            return queryClient.invalidateQueries({ queryKey: ["members", slug] });
        },
    });
}
