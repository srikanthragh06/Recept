import { invitePreviewSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

// what a link leads to; null if the link does not work
export function useInvitePreview(token: string) {
    return useQuery({
        queryKey: ["invite", token],
        queryFn: async () => {
            const response = await fetch(`/api/invites/${token}`);
            if (response.status === 404) {
                return null;
            }
            if (!response.ok) {
                throw new Error(`Could not load the invite: ${response.status}`);
            }
            return invitePreviewSchema.parse(await response.json());
        },
    });
}
