import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LuLogOut } from "react-icons/lu";
import { useAuthMe } from "../../auth/hooks/useAuthMe";
import { useLogout } from "../../auth/hooks/useLogout";
import { initialsOf } from "../initialsOf";

// who is logged in; clicking opens a menu with "Log out"
export default function AccountRow() {
    const { data: user } = useAuthMe();
    const { mutate: logout } = useLogout();

    // RequireAuth has already made sure there is a user
    if (!user) {
        return null;
    }
    // Google does not always give a name
    const displayName = user.name ?? user.email;

    return (
        // Radix closes the menu on Escape or a click outside
        <DropdownMenu.Root>
            <DropdownMenu.Trigger className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left focus-visible:outline-3 focus-visible:outline-focus data-[state=open]:bg-sidebar-open">
                {/* the Google photo, or initials if there is none */}
                {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-9 shrink-0 rounded-full" />
                ) : (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tangerine text-[13px] font-semibold text-ink">
                        {initialsOf(displayName)}
                    </span>
                )}
                {/* long names and emails are cut off */}
                <span className="min-w-0 font-body leading-[1.2]">
                    <span className="block truncate text-[15px] font-semibold">{displayName}</span>
                    <span className="block truncate text-[13px] text-muted">{user.email}</span>
                </span>
            </DropdownMenu.Trigger>

            {/* opens above the row */}
            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    side="top"
                    sideOffset={16}
                    className="w-[calc(var(--radix-dropdown-menu-trigger-width)-1rem)] rounded-lg border border-border bg-white p-1 font-body text-ink shadow-xl"
                >
                    <DropdownMenu.Item
                        onSelect={() => {
                            logout();
                        }}
                        className="flex h-12 cursor-pointer items-center gap-4 rounded-md px-4 text-[15px] font-semibold outline-none data-highlighted:bg-hover"
                    >
                        <LuLogOut className="size-4" aria-hidden />
                        Log out
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
