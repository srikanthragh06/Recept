import { Navigate, Outlet } from "react-router";
import { useAuthMe } from "../features/auth/hooks/useAuthMe";

export default function RequireAuth() {
    const { data: user, isPending, error } = useAuthMe();

    // wait until the backend says who this is
    if (isPending) {
        return <p>Loading...</p>;
    }
    if (error) {
        return <p>Could not reach the server</p>;
    }

    // nobody is logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // show the protected page
    return <Outlet />;
}
