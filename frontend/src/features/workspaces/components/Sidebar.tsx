import type { Workspace } from "@recept/shared";
import { Link, NavLink } from "react-router";
import Logo from "../../../components/Logo";
import AccountRow from "./AccountRow";

// NavLink knows which page is open; that link is white with black text
function linkClass({ isActive }: { isActive: boolean }) {
    const colours = isActive ? "bg-white text-ink" : "text-white";
    return `rounded-lg px-3 py-2 text-base font-semibold ${colours}`;
}

// the black panel on the left of a workspace page
export default function Sidebar({ workspace }: { workspace: Workspace }) {
    const workspacePath = `/w/${workspace.slug}`;

    return (
        <aside className="flex w-60 flex-col bg-ink px-6 pt-8 pb-6 font-body text-white">
            <Link to="/">
                <Logo className="text-[23px]" onDark />
            </Link>

            {/* the current workspace and your role in it */}
            <div className="mt-7 rounded-lg border border-divider-on-dark px-3 py-2 leading-[1.2]">
                <p className="truncate text-base font-semibold">{workspace.name}</p>
                <p className="text-[13px] text-on-dark-muted capitalize">{workspace.role}</p>
            </div>

            <nav className="mt-7 flex flex-col gap-1">
                {/* "end" stops Home staying white on the pages under it */}
                <NavLink to={workspacePath} end className={linkClass}>
                    Home
                </NavLink>
                <NavLink to={`${workspacePath}/members`} className={linkClass}>
                    Members
                </NavLink>
                {/* only admins can change settings */}
                {workspace.role === "admin" && (
                    <NavLink to={`${workspacePath}/settings`} className={linkClass}>
                        Settings
                    </NavLink>
                )}
            </nav>

            {/* pushed to the bottom, under a divider; the row reaches a little wider than the text */}
            <div className="mt-auto border-t border-line-on-dark pt-3">
                <div className="-mx-2 mb-2">
                    <AccountRow />
                </div>
            </div>
        </aside>
    );
}
