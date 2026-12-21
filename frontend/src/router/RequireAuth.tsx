import { Navigate, Outlet } from "react-router";
import CenteredMessage from "../components/CenteredMessage";
import { useAuthMe } from "../features/auth/hooks/useAuthMe";

export default function RequireAuth() {
    const { data: user, isPending, error } = useAuthMe();

    // wait until the backend says who this is
    if (isPending) {
        return <CenteredMessage text="Loading..." />;
    }
    if (error) {
        return <CenteredMessage text="Could not reach the server" />;
    }

    // nobody is logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // show the protected page
    return <Outlet />;
}
