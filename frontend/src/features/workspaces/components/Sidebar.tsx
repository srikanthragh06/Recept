import type { Workspace } from "@recept/shared";
import SidebarContent from "./SidebarContent";

// the black panel on the left of a workspace page; phones get PhoneMenu instead
export default function Sidebar({ workspace }: { workspace: Workspace }) {
    return (
        <aside className="hidden w-60 flex-col bg-ink px-6 pt-8 pb-6 font-body text-white md:flex">
            <SidebarContent workspace={workspace} />
        </aside>
    );
}
