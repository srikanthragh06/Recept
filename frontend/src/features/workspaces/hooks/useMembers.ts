import { memberSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

// everyone in the workspace, oldest first
export function useMembers(slug: string) {
    return useQuery({
        queryKey: ["members", slug],
        queryFn: async () => {
            const response = await fetch(`/api/workspaces/${slug}/members`);
            if (!response.ok) {
                throw new Error(`Could not load the members: ${response.status}`);
            }
            return memberSchema.array().parse(await response.json());
        },
    });
}
