import { useParams } from "react-router";
import { useAuthMe } from "../../auth/hooks/useAuthMe";
import { useMembers } from "../hooks/useMembers";
import { initialsOf } from "../initialsOf";

export default function MembersPage() {
    const { slug = "" } = useParams();
    const { data: members, isPending } = useMembers(slug);
    const { data: user } = useAuthMe();

    return (
        <main className="flex-1 px-16 py-14 font-body text-ink">
            <div className="max-w-[760px]">
                <h1 className="border-b border-border pb-10 font-heading text-[40px] leading-[48px] font-bold tracking-[-1px]">
                    Members
                </h1>

                {isPending && <p className="mt-6 text-[15px] text-secondary">Loading...</p>}
                {!isPending && !members && (
                    <p role="alert" className="mt-6 text-[15px] text-error">
                        Couldn't load the members. Reload to try again.
                    </p>
                )}

                <ul>
                    {members?.map((member) => {
                        // Google does not always give a name
                        const displayName = member.name ?? member.email;
                        return (
                            <li key={member.id} className="flex h-[69px] items-center gap-4 border-b border-border">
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
                                </div>

                                {/* the right margin leaves room for the row's menu, added later */}
                                <p className="mr-10 w-22 shrink-0 text-[15px] capitalize">{member.role}</p>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </main>
    );
}
