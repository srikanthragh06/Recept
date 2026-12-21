import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { Workspace } from "@recept/shared";
import { Link } from "react-router";
import { useWorkspaces } from "../hooks/useWorkspaces";

// the current workspace; clicking opens a menu to go to another one
export default function WorkspaceSwitcher({ workspace }: { workspace: Workspace }) {
    const { data: workspaces = [] } = useWorkspaces();

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger className="flex w-full items-center gap-2 rounded-lg border border-divider-on-dark px-3 py-2 text-left leading-[1.2] focus-visible:outline-3 focus-visible:outline-focus">
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-base leading-[1.2] font-semibold">{workspace.name}</span>
                    <span className="block text-[13px] text-on-dark-muted capitalize">{workspace.role}</span>
                </span>
                <span aria-hidden>↕</span>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    align="start"
                    sideOffset={8}
                    className="w-66 rounded-xl border border-border bg-white p-1.5 font-body text-ink shadow-xl"
                >
                    {/* one row per workspace, with a tick on the current one */}
                    {workspaces.map((candidate) => {
                        const isCurrent = candidate.slug === workspace.slug;
                        const rowClass = "flex items-center gap-3 rounded-lg px-3 py-2 leading-[1.2] outline-none data-highlighted:bg-hover";
                        const rowContent = (
                            <>
                                <span className="w-3.5 shrink-0 font-bold text-tangerine" aria-hidden>
                                    {isCurrent && "✓"}
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate text-[15px] font-semibold">{candidate.name}</span>
                                    <span className="block text-[13px] text-muted capitalize">{candidate.role}</span>
                                </span>
                            </>
                        );

                        // you are already there, so this row only closes the menu
                        if (isCurrent) {
                            return (
                                <DropdownMenu.Item key={candidate.slug} className={`${rowClass} bg-hover`}>
                                    {rowContent}
                                </DropdownMenu.Item>
                            );
                        }
                        return (
                            <DropdownMenu.Item key={candidate.slug} asChild>
                                <Link to={`/w/${candidate.slug}`} className={rowClass}>
                                    {rowContent}
                                </Link>
                            </DropdownMenu.Item>
                        );
                    })}

                    <DropdownMenu.Separator className="my-1.5 h-px bg-border" />

                    <DropdownMenu.Item asChild>
                        {/* the left padding lines the text up with the names above */}
                        <Link
                            to="/new"
                            className="block rounded-lg py-3 pr-3 pl-9.5 text-[15px] font-semibold outline-none data-highlighted:bg-hover"
                        >
                            Create workspace
                        </Link>
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
