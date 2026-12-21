import type { WorkspaceRole } from "@recept/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useChangeMemberRole(slug: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, role }: { userId: string; role: WorkspaceRole }) => {
            const response = await fetch(`/api/workspaces/${slug}/members/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ role }),
            });
            if (!response.ok) {
                throw new Error(`Could not change the role: ${response.status}`);
            }
        },
        // load the list again, so the row shows the new role
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ["members", slug] });
        },
    });
}
