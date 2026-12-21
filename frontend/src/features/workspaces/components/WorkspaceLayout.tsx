import { useEffect } from "react";
import { Navigate, Outlet, useParams } from "react-router";
import CenteredMessage from "../../../components/CenteredMessage";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { saveLastWorkspaceSlug } from "../lastWorkspace";
import Sidebar from "./Sidebar";
import WorkspaceLoading from "./WorkspaceLoading";

// wraps every /w/:slug page
export default function WorkspaceLayout() {
    const { slug } = useParams();
    const { data: workspaces, isPending } = useWorkspaces();

    // the one in the address, if it is yours
    const workspace = workspaces?.find((candidate) => candidate.slug === slug);

    // remember it, so "/" opens it next time
    useEffect(() => {
        if (workspace) {
            saveLastWorkspaceSlug(workspace.slug);
        }
    }, [workspace]);

    // wait for your list of workspaces
    if (isPending) {
        return <WorkspaceLoading />;
    }
    if (!workspaces) {
        return <CenteredMessage text="Could not reach the server" />;
    }
    // not yours, so "/" picks another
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
