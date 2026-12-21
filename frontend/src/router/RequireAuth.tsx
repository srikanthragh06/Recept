import { Navigate, Outlet, useLocation } from "react-router";
import CenteredMessage from "../components/CenteredMessage";
import { useAuthMe } from "../features/auth/hooks/useAuthMe";
import { saveInvitePath } from "../features/auth/invitePath";

export default function RequireAuth() {
    const { data: user, isPending, error } = useAuthMe();
    const { pathname } = useLocation();

    // wait until the backend says who this is
    if (isPending) {
        return <CenteredMessage text="Loading..." />;
    }
    if (error) {
        return <CenteredMessage text="Could not reach the server" />;
    }

    // nobody is logged in
    if (!user) {
        // an invite link is opened again after logging in
        if (pathname.startsWith("/invite/")) {
            saveInvitePath(pathname);
        }
        return <Navigate to="/login" replace />;
    }

    // show the protected page
    return <Outlet />;
}
