import type { Member } from "@recept/shared";
import { useState } from "react";
import { useParams } from "react-router";
import { useAuthMe } from "../../auth/hooks/useAuthMe";
import InviteDialog from "../components/InviteDialog";
import LeaveWorkspaceDialog from "../components/LeaveWorkspaceDialog";
import MemberMenu from "../components/MemberMenu";
import PendingInvites from "../components/PendingInvites";
import RemoveMemberDialog from "../components/RemoveMemberDialog";
import { useChangeMemberRole } from "../hooks/useChangeMemberRole";
import { useMembers } from "../hooks/useMembers";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { initialsOf } from "../initialsOf";

export default function MembersPage() {
    // the members, the logged-in user and their workspaces
    const { slug = "" } = useParams();
    const { data: members, isPending } = useMembers(slug);
    const { data: user } = useAuthMe();
    const { data: workspaces } = useWorkspaces();
    const { mutate: changeRole, isError: hasRoleChangeFailed } = useChangeMemberRole(slug);

    // which pop-up is open; "Remove" also needs the person it is asking about
    const [memberToRemove, setMemberToRemove] = useState<Member | null>(null);
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
    const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);

    // what this user may do here
    const workspace = workspaces?.find((candidate) => candidate.slug === slug);
    const isAdmin = workspace?.role === "admin";
    const isOnlyAdmin = isAdmin && members?.filter((member) => member.role === "admin").length === 1;

    // the list of members, then the pending invites and the pop-ups
    return (
        <main className="flex-1 px-5 py-8 font-body text-ink md:px-16 md:py-14">
            <div className="max-w-[760px]">
                <div className="flex flex-col gap-5 border-b border-border pb-5 md:flex-row md:items-center md:justify-between md:pb-10">
                    <h1 className="font-heading text-[32px] leading-[48px] font-bold tracking-[-1px] md:text-[40px]">Members</h1>
                    {isAdmin && (
                        <button
                            type="button"
                            onClick={() => {
                                setIsInviteDialogOpen(true);
                            }}
                            className="h-12 rounded-lg bg-ink px-6 text-base font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                        >
                            Invite people
                        </button>
                    )}
                </div>

                {isPending && <p className="mt-6 text-[15px] text-secondary">Loading...</p>}
                {!isPending && !members && (
                    <p role="alert" className="mt-6 text-[15px] text-error">
                        Couldn't load the members. Reload to try again.
                    </p>
                )}

                {hasRoleChangeFailed && (
                    <p role="alert" className="mt-4 mb-2 text-[15px] text-error">
                        Couldn't change the role. Try again.
                    </p>
                )}

                <ul>
                    {members?.map((member) => {
                        // Google does not always give a name
                        const displayName = member.name ?? member.email;
                        return (
                            <li key={member.id} className="flex items-center gap-4 border-b border-border py-4 md:h-[69px] md:py-0">
                                {/* the Google photo, or initials if there is none */}
                                {member.avatarUrl ? (
                                    <img src={member.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-10 shrink-0 rounded-full" />
                                ) : (
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-track text-sm font-semibold">
                                        {initialsOf(displayName)}
                                    </span>
                                )}

                                <div className="min-w-0 flex-1 leading-[1.2]">
                                    <p className="truncate text-base leading-[1.2] font-semibold">
                                        {displayName}
                                        {member.id === user?.id && <span className="font-normal text-muted"> (you)</span>}
                                    </p>
                                    <p className="truncate text-sm leading-[1.2] text-muted">{member.email}</p>
                                    {/* on a phone the role goes under the email */}
                                    <p className="text-sm leading-[1.4] capitalize md:hidden">{member.role}</p>
                                </div>

                                {/* wider screens give it a column of its own */}
                                <p className="hidden w-22 shrink-0 text-[15px] capitalize md:block">{member.role}</p>

                                {/* admins get a menu on every row but their own */}
                                <div className="-ml-4 w-10 shrink-0">
                                    {isAdmin && member.id !== user?.id && (
                                        <MemberMenu
                                            member={member}
                                            onRoleChange={(role) => {
                                                changeRole({ userId: member.id, role });
                                            }}
                                            onRemove={() => {
                                                setMemberToRemove(member);
                                            }}
                                        />
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>

                {isAdmin && <PendingInvites slug={slug} />}

                {members && (
                    <button
                        type="button"
                        onClick={() => {
                            setIsLeaveDialogOpen(true);
                        }}
                        className="mt-10 max-md:min-h-11 text-[15px] font-semibold text-error underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                    >
                        Leave workspace
                    </button>
                )}

                {/* the pop-ups */}
                {isInviteDialogOpen && workspace && (
                    <InviteDialog
                        slug={slug}
                        workspaceName={workspace.name}
                        onClose={() => {
                            setIsInviteDialogOpen(false);
                        }}
                    />
                )}

                {isLeaveDialogOpen && workspace && (
                    <LeaveWorkspaceDialog
                        slug={slug}
                        workspaceName={workspace.name}
                        isOnlyAdmin={isOnlyAdmin}
                        onClose={() => {
                            setIsLeaveDialogOpen(false);
                        }}
                    />
                )}

                {memberToRemove && workspace && (
                    <RemoveMemberDialog
                        member={memberToRemove}
                        slug={slug}
                        workspaceName={workspace.name}
                        onClose={() => {
                            setMemberToRemove(null);
                        }}
                    />
                )}
            </div>
        </main>
    );
}
