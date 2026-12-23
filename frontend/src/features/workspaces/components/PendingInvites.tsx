import { useInvites } from "../hooks/useInvites";
import { useRevokeInvite } from "../hooks/useRevokeInvite";

// "Expires today", "Expires tomorrow" or "Expires in 6 days"
function expiryText(expiresAt: string) {
    // count whole calendar days, so both dates are moved to midnight
    const today = new Date().setHours(0, 0, 0, 0);
    const expiryDay = new Date(expiresAt).setHours(0, 0, 0, 0);
    const daysLeft = Math.round((expiryDay - today) / (24 * 60 * 60 * 1000));

    if (daysLeft === 0) {
        return "Expires today";
    }
    if (daysLeft === 1) {
        return "Expires tomorrow";
    }
    return `Expires in ${daysLeft} days`;
}

// the unused invite links; only admins may see them
export default function PendingInvites({ slug }: { slug: string }) {
    const { data: invites } = useInvites(slug);
    const { mutate: revokeInvite, isError: hasRevokeFailed } = useRevokeInvite(slug);

    // nothing to show while loading, or when there are no links
    if (!invites?.length) {
        return null;
    }

    return (
        <section className="mt-10">
            <h2 className="font-heading text-2xl font-bold">Pending invites</h2>

            {hasRevokeFailed && (
                <p role="alert" className="mt-3 text-[15px] text-error">
                    Couldn't revoke the invite. Try again.
                </p>
            )}

            <ul className="mt-3">
                {invites.map((invite) => {
                    return (
                        <li key={invite.id} className="flex items-center gap-4 border-b border-border py-4 md:h-[65px] md:gap-8 md:py-0">
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-base leading-[1.2] font-semibold">
                                    {invite.label ?? "Invite link"}
                                </p>
                                <p className="text-sm leading-[1.4] text-muted">
                                    {/* on a phone the role leads this line */}
                                    <span className="capitalize md:hidden">{invite.role}. </span>
                                    {expiryText(invite.expiresAt)}
                                </p>
                            </div>

                            <p className="hidden w-14 shrink-0 text-[15px] capitalize md:block">{invite.role}</p>

                            <button
                                type="button"
                                onClick={() => {
                                    revokeInvite(invite.id);
                                }}
                                className="max-md:min-h-11 text-[15px] font-semibold underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                            >
                                Revoke
                            </button>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
