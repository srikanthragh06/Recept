import type { WorkspaceNameInput } from "@recept/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function createWorkspace(workspaceInput: WorkspaceNameInput) {
    const response = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workspaceInput),
    });
    if (!response.ok) {
        throw new Error(`Could not create the workspace: ${response.status}`);
    }
    // the address part of the new workspace
    return (await response.json()) as { slug: string };
}

// create a workspace with the logged-in user as its admin
export function useCreateWorkspace() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createWorkspace,
        // the cached list is missing the new workspace, so load it again
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ["workspaces"] });
        },
    });
}
