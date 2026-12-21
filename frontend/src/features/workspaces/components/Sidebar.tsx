import type { Workspace } from "@recept/shared";
import { Link } from "react-router";
import Logo from "../../../components/Logo";
import AccountRow from "./AccountRow";

// the black panel on the left of a workspace page
export default function Sidebar({ workspace }: { workspace: Workspace }) {
    const workspacePath = `/w/${workspace.slug}`;

    return (
        <aside className="flex w-60 flex-col bg-ink p-6 text-white">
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
            {/* pushed to the bottom, under a divider; the row reaches a little wider than the text */}
            <div className="mt-auto border-t border-line-on-dark pt-3">
                <div className="-mx-2 mb-2">
                    <AccountRow />
                </div>
            </div>
        </aside>
    );
}
