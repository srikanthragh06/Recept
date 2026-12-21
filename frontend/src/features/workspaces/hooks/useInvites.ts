import { inviteSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

// links that nobody has used yet, newest first
export function useInvites(slug: string) {
    return useQuery({
        queryKey: ["invites", slug],
        queryFn: async () => {
            const response = await fetch(`/api/invites/workspaces/${slug}`);
            if (!response.ok) {
                throw new Error(`Could not load the invites: ${response.status}`);
            }
            return inviteSchema.array().parse(await response.json());
        },
    });
}
