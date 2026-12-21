import { useEffect } from "react";
import { Outlet, useParams } from "react-router";
import CenteredMessage from "../../../components/CenteredMessage";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { saveLastWorkspaceSlug } from "../lastWorkspace";
import Sidebar from "./Sidebar";
import WorkspaceLoading from "./WorkspaceLoading";
import WorkspaceNotFound from "./WorkspaceNotFound";

// wraps every /w/:slug page
export default function WorkspaceLayout() {
    const { slug } = useParams();
    const { data: workspaces, isPending, isFetching } = useWorkspaces();

    // the one in the address, if it is yours
    const workspace = workspaces?.find((candidate) => candidate.slug === slug);

    // remember it, so "/" opens it next time
    useEffect(() => {
        if (workspace) {
            saveLastWorkspaceSlug(workspace.slug);
        }
    }, [workspace]);

    // wait for your list of workspaces; a just created one may still be on its way
    if (isPending || (!workspace && isFetching)) {
        return <WorkspaceLoading />;
    }
    if (!workspaces) {
        return <CenteredMessage text="Could not reach the server" />;
    }
    if (!workspace) {
        return <WorkspaceNotFound />;
    }

    return (
        <div className="flex min-h-dvh">
            <Sidebar workspace={workspace} />
            {/* the current page goes here */}
            <Outlet />
        </div>
    );
}
