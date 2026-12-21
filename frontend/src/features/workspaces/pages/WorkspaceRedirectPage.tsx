import { Navigate } from "react-router";
import CenteredMessage from "../../../components/CenteredMessage";
import WorkspaceLoading from "../components/WorkspaceLoading";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { getLastWorkspaceSlug } from "../lastWorkspace";

// "/" shows nothing of its own; it sends the user to a workspace
export default function WorkspaceRedirectPage() {
    const { data: workspaces, isPending, isFetching, error } = useWorkspaces();

    // wait for a fresh list, so a just created workspace is in it
    if (isPending || isFetching) {
        return <WorkspaceLoading />;
    }
    if (error) {
        return <CenteredMessage text="Could not reach the server" />;
    }

    // the last used one if it is still theirs, otherwise the earliest joined
    const lastSlug = getLastWorkspaceSlug();
    const workspaceToOpen = workspaces.find((workspace) => workspace.slug === lastSlug) ?? workspaces[0];

    // no workspace yet, so make one
    if (!workspaceToOpen) {
        return <Navigate to="/new" replace />;
    }
    return <Navigate to={`/w/${workspaceToOpen.slug}`} replace />;
}
