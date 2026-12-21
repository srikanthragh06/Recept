import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Logo from "../../../components/Logo";
import LoginProgress, { type LoginStatus } from "../components/LoginProgress";
import { finishGoogleLogin } from "../google";
import { takeInvitePath } from "../invitePath";

// how long "You're logged in" stays up before the home page opens
const SUCCESS_SCREEN_MS = 1000;

// what the screen says for each login status
const statusMessages = {
    loading: { heading: "Logging in...", text: "Checking your Google account." },
    success: { heading: "You're logged in", text: "Opening your home page..." },
    failed: { heading: "Login failed", text: "Google sign-in didn't finish. Try again." },
};

export default function GoogleCallbackPage() {
    // Google puts these in the address when it sends the browser back
    const [searchParams] = useSearchParams();
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const navigate = useNavigate();

    // a code works only once, so never retry or refetch
    const { isSuccess: isLoggedIn, isError: hasLoginFailed } = useQuery({
        queryKey: ["google-login", code],
        queryFn: () => finishGoogleLogin(code, state),
        retry: false,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });

    // once logged in, show the success screen briefly, then go to the invite or home
    useEffect(() => {
        if (!isLoggedIn) {
            return;
        }
        const redirectTimer = setTimeout(() => {
            navigate(takeInvitePath() ?? "/", { replace: true });
        }, SUCCESS_SCREEN_MS);
        return () => {
            clearTimeout(redirectTimer);
        };
    }, [isLoggedIn, navigate]);

    // which of the three screens to show
    let loginStatus: LoginStatus = "loading";
    if (hasLoginFailed) {
        loginStatus = "failed";
    } else if (isLoggedIn) {
        loginStatus = "success";
    }

    // progress line, message, and a way back if it failed
    return (
        <div className="flex min-h-dvh flex-col bg-white px-6 py-8 font-body text-ink sm:px-10">
            <Logo className="h-[30px]" />

            <main className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[440px]" role={loginStatus === "failed" ? "alert" : "status"}>
                    <LoginProgress status={loginStatus} />
                    <h1 className="mt-10 font-heading text-4xl leading-[1.05] font-bold tracking-[-1px] sm:text-5xl sm:tracking-[-1.5px]">
                        {statusMessages[loginStatus].heading}
                    </h1>
                    <p className="mt-5 text-lg leading-[1.55] text-secondary">{statusMessages[loginStatus].text}</p>

                    {loginStatus === "failed" && (
                        <Link
                            to="/login"
                            className="mt-7 flex h-13 w-full items-center justify-center rounded-lg bg-ink px-8 text-[17px] font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus sm:inline-flex sm:w-auto"
                        >
                            Try again
                        </Link>
                    )}
                </div>
            </main>
        </div>
    );
}
