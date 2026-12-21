import type { WorkspaceNameInput } from "@recept/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

// save a new name for the workspace
export function useRenameWorkspace(slug: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (workspaceInput: WorkspaceNameInput) => {
            const response = await fetch(`/api/workspaces/${slug}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(workspaceInput),
            });
            if (!response.ok) {
                throw new Error(`Could not rename the workspace: ${response.status}`);
            }
        },
        // load the list again, so the sidebar shows the new name
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ["workspaces"] });
        },
    });
}
