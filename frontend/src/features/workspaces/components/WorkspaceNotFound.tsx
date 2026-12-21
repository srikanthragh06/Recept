import { Link } from "react-router";
import LogoHeader from "../../../components/LogoHeader";

// shown for a workspace that is missing, and for one you are not a member of
export default function WorkspaceNotFound() {
    return (
        <div className="flex min-h-dvh flex-col bg-white px-6 py-8 font-body text-ink">
            <LogoHeader />

            <main className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[440px]">
                    <h1 className="font-heading text-5xl leading-[1.05] font-bold tracking-[-1.5px]">
                        This workspace doesn't exist
                    </h1>
                    <p className="mt-5 text-[17px] leading-[26px] text-secondary">
                        Check the address, or go back to your workspaces.
                    </p>
                    <Link
                        to="/"
                        className="mt-5 flex h-13 w-full items-center justify-center rounded-lg bg-ink text-[17px] font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                    >
                        Go to Recept
                    </Link>
                </div>
            </main>
        </div>
    );
}
