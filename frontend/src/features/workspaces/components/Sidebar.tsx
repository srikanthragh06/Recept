import type { Workspace } from "@recept/shared";
import { Link } from "react-router";
import Logo from "../../../components/Logo";

// the black panel on the left of a workspace page
export default function Sidebar({ workspace }: { workspace: Workspace }) {
    const workspacePath = `/w/${workspace.slug}`;

    return (
        <aside className="w-60 bg-ink p-6 text-white">
            <Link to="/">
                <Logo className="text-[23px]" onDark />
            </Link>
            <p className="mt-6 truncate text-on-dark-muted">{workspace.name}</p>
            <Link to={workspacePath} className="mt-6 block font-semibold">
                Home
            </Link>
            <Link to={`${workspacePath}/members`} className="mt-4 block font-semibold">
                Members
            </Link>
            {/* only admins can change settings */}
            {workspace.role === "admin" && (
                <Link to={`${workspacePath}/settings`} className="mt-4 block font-semibold">
                    Settings
                </Link>
            )}
        </aside>
    );
}
