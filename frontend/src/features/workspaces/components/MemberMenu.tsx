import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { Member, WorkspaceRole } from "@recept/shared";

type MemberMenuProps = {
    member: Member;
    onRoleChange: (role: WorkspaceRole) => void;
    onRemove: () => void;
};

// the "..." on a member's row
export default function MemberMenu({ member, onRoleChange, onRemove }: MemberMenuProps) {
    // offer the role the person does not have
    const otherRole = member.role === "admin" ? "member" : "admin";

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger
                aria-label={`Actions for ${member.name ?? member.email}`}
                className="flex size-10 max-md:size-11 items-center justify-center rounded-lg font-bold focus-visible:outline-3 focus-visible:outline-focus data-[state=open]:bg-hover"
            >
                ···
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="w-64 rounded-xl border border-border bg-white p-1.5 font-body text-ink shadow-xl"
                >
                    <DropdownMenu.Item
                        onSelect={() => {
                            onRoleChange(otherRole);
                        }}
                        className="flex h-11 cursor-pointer items-center rounded-lg px-3 text-[15px] font-semibold outline-none data-highlighted:bg-hover"
                    >
                        {otherRole === "admin" ? "Promote to admin" : "Demote to member"}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                        onSelect={onRemove}
                        className="flex h-11 cursor-pointer items-center rounded-lg px-3 text-[15px] font-semibold text-error outline-none data-highlighted:bg-hover"
                    >
                        Remove from workspace
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
