import type { Workspace } from "@recept/shared";
import { Link, NavLink } from "react-router";
import Logo from "../../../components/Logo";
import AccountRow from "./AccountRow";
import WorkspaceSwitcher from "./WorkspaceSwitcher";

// NavLink knows which page is open; that link is black with white text
function navLinkClass({ isActive }: { isActive: boolean }) {
    const colours = isActive ? "bg-ink text-white" : "text-ink";
    return `rounded-lg px-3 py-2 text-base font-semibold ${colours}`;
}

// what the sidebar holds, and the menu on a phone
export default function SidebarContent({ workspace }: { workspace: Workspace }) {
    const workspacePath = `/w/${workspace.slug}`;

    return (
        <>
            <Link to="/">
                <Logo className="h-[30px]" />
            </Link>

            <div className="mt-7">
                <WorkspaceSwitcher workspace={workspace} />
            </div>

            <nav className="mt-7 flex flex-col gap-1">
                {/* "end" stops Home staying white on the pages under it */}
                <NavLink to={workspacePath} end className={navLinkClass}>
                    Home
                </NavLink>
                <NavLink to={`${workspacePath}/members`} className={navLinkClass}>
                    Members
                </NavLink>
                {/* only admins can change settings */}
                {workspace.role === "admin" && (
                    <NavLink to={`${workspacePath}/settings`} className={navLinkClass}>
                        Settings
                    </NavLink>
                )}
            </nav>

            {/* pushed to the bottom, under a divider; the row reaches a little wider than the text */}
            <div className="mt-auto border-t border-sidebar-line pt-3">
                <div className="-mx-2 mb-2">
                    <AccountRow />
                </div>
            </div>
        </>
    );
}
