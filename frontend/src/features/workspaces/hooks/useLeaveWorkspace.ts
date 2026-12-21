import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useLeaveWorkspace(slug: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const response = await fetch(`/api/workspaces/${slug}/leave`, { method: "POST" });
            if (!response.ok) {
                throw new Error(`Could not leave the workspace: ${response.status}`);
            }
        },
        // WorkspaceLayout sees the workspace is gone from the list and goes to "/"
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ["workspaces"] });
        },
        // someone may have changed the admins, so load the members again
        onError: () => {
            return queryClient.invalidateQueries({ queryKey: ["members", slug] });
        },
    });
}
