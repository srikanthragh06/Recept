import * as Dialog from "@radix-ui/react-dialog";
import type { Workspace } from "@recept/shared";
import { useEffect, useState } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { Link, useLocation } from "react-router";
import SidebarContent from "./SidebarContent";

// the top bar on a phone, with a button that slides the sidebar in
export default function PhoneMenu({ workspace }: { workspace: Workspace }) {
    const [isOpen, setIsOpen] = useState(false);
    // changes on every click on a link, even a link to the page you are on
    const { key: visitKey } = useLocation();

    // close the menu after going somewhere
    useEffect(() => {
        setIsOpen(false);
    }, [visitKey]);

    return (
        <header className="flex h-15 items-center gap-2 bg-ink px-3.5 font-body text-white md:hidden">
            {/* Radix closes the menu on Escape or a tap outside */}
            <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
                <Dialog.Trigger
                    aria-label="Open menu"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg focus-visible:outline-3 focus-visible:outline-focus"
                >
                    <LuMenu className="size-6" aria-hidden />
                </Dialog.Trigger>

                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                    <Dialog.Content
                        aria-describedby={undefined}
                        className="fixed inset-y-0 left-0 flex w-76 max-w-[85vw] flex-col overflow-y-auto bg-ink px-6 pt-8 pb-6 font-body text-white motion-safe:animate-slide-in"
                    >
                        {/* read out by screen readers only */}
                        <Dialog.Title className="sr-only">Menu</Dialog.Title>
                        <Dialog.Close
                            aria-label="Close menu"
                            className="absolute top-8 right-3.5 flex size-10 items-center justify-center rounded-lg focus-visible:outline-3 focus-visible:outline-focus"
                        >
                            <LuX className="size-6" aria-hidden />
                        </Dialog.Close>

                        <SidebarContent workspace={workspace} />
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>

            <span className="min-w-0 flex-1 truncate text-[17px] font-semibold">{workspace.name}</span>

            <Link to="/" aria-label="Recept home" className="shrink-0">
                <img src="/logos/recept-mascot-for-dark.svg" alt="" width={40} height={30} />
            </Link>
        </header>
    );
}
