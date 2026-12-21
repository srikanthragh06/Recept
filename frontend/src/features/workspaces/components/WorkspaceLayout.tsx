import { useEffect } from "react";
import { Outlet, useLocation, useParams } from "react-router";
import CenteredMessage from "../../../components/CenteredMessage";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { saveLastWorkspaceSlug } from "../lastWorkspace";
import PhoneMenu from "./PhoneMenu";
import Sidebar from "./Sidebar";
import WorkspaceLoading from "./WorkspaceLoading";
import WorkspaceNotFound from "./WorkspaceNotFound";

// wraps every /w/:slug page
export default function WorkspaceLayout() {
    const { slug } = useParams();
    const { data: workspaces, isPending, isFetching, refetch } = useWorkspaces();
    // changes on every page change
    const { key: visitKey } = useLocation();

    // get a fresh list on each page, in case you have been removed
    useEffect(() => {
        // if a fetch is already running, wait for that one
        refetch({ cancelRefetch: false });
    }, [visitKey, refetch]);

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
        // on a phone the bar sits above the page; wider screens have the sidebar beside it
        <div className="flex min-h-dvh flex-col md:flex-row">
            <PhoneMenu workspace={workspace} />
            <Sidebar workspace={workspace} />
            {/* the current page goes here */}
            <Outlet />
        </div>
    );
}
