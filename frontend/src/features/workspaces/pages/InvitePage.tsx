import { Link, Navigate, useParams } from "react-router";
import CenteredMessage from "../../../components/CenteredMessage";
import LogoHeader from "../../../components/LogoHeader";
import { useAuthMe } from "../../auth/hooks/useAuthMe";
import { useLogout } from "../../auth/hooks/useLogout";
import { useAcceptInvite } from "../hooks/useAcceptInvite";
import { useInvitePreview } from "../hooks/useInvitePreview";

const titleClass = "font-heading text-5xl leading-[1.05] font-bold tracking-[-1.5px]";
const textClass = "mt-5 text-[17px] leading-[26px] text-secondary";
const buttonClass =
    "mt-5 flex h-13 w-full items-center justify-center rounded-lg bg-ink text-[17px] font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus";

// what someone sees when they open an invite link
export default function InvitePage() {
    const { token = "" } = useParams();
    const { data: invite, isPending, error } = useInvitePreview(token);
    const { data: user } = useAuthMe();
    const { mutate: logout } = useLogout();
    const { mutate: join, isPending: isJoining, isError: hasJoinFailed } = useAcceptInvite(token);

    if (isPending) {
        return <CenteredMessage text="Loading..." />;
    }
    if (error) {
        return <CenteredMessage text="Could not reach the server" />;
    }

    // already in the workspace, so the link just opens it
    if (invite?.joined) {
        return <Navigate to={`/w/${invite.slug}`} replace />;
    }

    return (
        <div className="flex min-h-dvh flex-col bg-white px-6 py-8 font-body text-ink">
            <LogoHeader />

            <main className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[440px]">
                    {invite ? (
                        <>
                            <h1 className={titleClass}>Join {invite.workspaceName}</h1>
                            <p className={textClass}>
                                {invite.inviterName} invited you to join as {invite.role === "admin" ? "an" : "a"}{" "}
                                <strong className="font-semibold capitalize">{invite.role}</strong>.
                            </p>

                            {hasJoinFailed && (
                                <p role="alert" className="mt-3 text-[15px] text-error">
                                    Couldn't join the workspace. Try again.
                                </p>
                            )}

                            <button
                                type="button"
                                disabled={isJoining}
                                onClick={() => {
                                    join();
                                }}
                                className={buttonClass}
                            >
                                Join workspace
                            </button>

                            <p className="mt-6 text-[15px] text-secondary">
                                You're signed in as {user?.email}.{" "}
                                <button
                                    type="button"
                                    onClick={() => {
                                        logout();
                                    }}
                                    className="font-semibold underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                                >
                                    Use another account
                                </button>
                            </p>
                        </>
                    ) : (
                        <>
                            <h1 className={titleClass}>This invite no longer works</h1>
                            <p className={textClass}>
                                It has expired, been used or been revoked. Ask a workspace admin for a new link.
                            </p>
                            <Link to="/" className={buttonClass}>
                                Go to Recept
                            </Link>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
