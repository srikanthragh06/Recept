import { useQuery } from "@tanstack/react-query";
import { Link, Navigate, useSearchParams } from "react-router";
import { finishGoogleLogin } from "../google";

export default function GoogleCallbackPage() {
    // Google puts these in the address when it sends the browser back
    const [searchParams] = useSearchParams();
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    // a code works only once, so never retry or refetch
    const { isSuccess, isError } = useQuery({
        queryKey: ["google-login", code],
        queryFn: () => finishGoogleLogin(code, state),
        retry: false,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });

    if (isError) {
        return (
            <p>
                Login failed. <Link to="/login">Try again</Link>
            </p>
        );
    }
    if (isSuccess) {
        return <Navigate to="/" replace />;
    }
    return <p>Logging in...</p>;
}
