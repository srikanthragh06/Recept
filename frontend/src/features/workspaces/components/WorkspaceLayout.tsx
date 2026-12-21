import { Navigate, Outlet, useParams } from "react-router";
import CenteredMessage from "../../../components/CenteredMessage";
import { useWorkspaces } from "../hooks/useWorkspaces";
import Sidebar from "./Sidebar";
import WorkspaceLoading from "./WorkspaceLoading";

// wraps every /w/:slug page
export default function WorkspaceLayout() {
    const { slug } = useParams();
    const { data: workspaces, isPending } = useWorkspaces();

    // wait for your list of workspaces
    if (isPending) {
        return <WorkspaceLoading />;
    }
    if (!workspaces) {
        return <CenteredMessage text="Could not reach the server" />;
    }

    // find the one in the address; if it isn't yours, "/" picks another
    const workspace = workspaces.find((candidate) => candidate.slug === slug);
    if (!workspace) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="flex min-h-dvh">
            <Sidebar workspace={workspace} />
            {/* the current page goes here */}
            <Outlet />
        </div>
    );
}
