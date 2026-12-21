import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

// join the workspace and open it
export function useAcceptInvite(token: string) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: async () => {
            const response = await fetch(`/api/invites/${token}/accept`, { method: "POST" });
            if (!response.ok) {
                throw new Error(`Could not join: ${response.status}`);
            }
            const { slug } = (await response.json()) as { slug: string };
            return slug;
        },
        onSuccess: (slug) => {
            // forget the old list, so the new workspace is loaded before it is opened
            queryClient.removeQueries({ queryKey: ["workspaces"] });
            navigate(`/w/${slug}`);
        },
        // the link may have stopped working meanwhile, so look at it again
        onError: () => {
            return queryClient.invalidateQueries({ queryKey: ["invite", token] });
        },
    });
}
