import { userSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

// null means nobody is logged in
async function fetchAuthMe() {
    const response = await fetch("/api/auth/me");
    if (response.status === 401) {
        return null;
    }
    if (!response.ok) {
        throw new Error(`Could not load the user: ${response.status}`);
    }
    return userSchema.parse(await response.json());
}

// the logged-in user, cached and shared by every component
export function useAuthMe() {
    // use the cached answer for five minutes before asking the backend again
    return useQuery({ queryKey: ["me"], queryFn: fetchAuthMe, staleTime: 5 * 60 * 1000 });
}
