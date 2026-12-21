import { workspaceSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

// the earliest joined comes first
async function fetchWorkspaces() {
    const response = await fetch("/api/workspaces");
    if (!response.ok) {
        throw new Error(`Could not load the workspaces: ${response.status}`);
    }
    return workspaceSchema.array().parse(await response.json());
}

// the logged-in user's workspaces, cached and shared by every component
export function useWorkspaces() {
    return useQuery({ queryKey: ["workspaces"], queryFn: fetchWorkspaces });
}
