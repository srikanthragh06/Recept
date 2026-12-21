import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

// leave the workspace and go to "/"
export function useLeaveWorkspace(slug: string) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: async () => {
            const response = await fetch(`/api/workspaces/${slug}/leave`, { method: "POST" });
            if (!response.ok) {
                throw new Error(`Could not leave the workspace: ${response.status}`);
            }
        },
        onSuccess: () => {
            // forget the old list, then let "/" open another workspace
            queryClient.removeQueries({ queryKey: ["workspaces"] });
            navigate("/", { replace: true });
        },
        // someone may have changed the admins, so load the members again
        onError: () => {
            return queryClient.invalidateQueries({ queryKey: ["members", slug] });
        },
    });
}
