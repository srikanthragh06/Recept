import { useMutation, useQueryClient } from "@tanstack/react-query";

async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
        throw new Error(`Could not log out: ${response.status}`);
    }
}

// end the session on the backend
export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: logout,
        // nobody is logged in now, so RequireAuth goes to the login page
        onSuccess: () => {
            queryClient.setQueryData(["me"], null);
        },
    });
}
