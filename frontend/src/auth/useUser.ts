import { userSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

// null means nobody is logged in
async function fetchUser() {
    const res = await fetch("/api/auth/me");
    if (res.status === 401) {
        return null;
    }
    if (!res.ok) {
        throw new Error(`Could not load the user: ${res.status}`);
    }
    return userSchema.parse(await res.json());
}

export function useUser() {
    return useQuery({ queryKey: ["me"], queryFn: fetchUser });
}
