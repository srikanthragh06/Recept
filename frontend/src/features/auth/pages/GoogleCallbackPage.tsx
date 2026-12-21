import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Logo from "../../../components/Logo";
import LoginProgress, { type LoginStatus } from "../components/LoginProgress";
import { finishGoogleLogin } from "../google";

// how long "You're logged in" stays up before the home page opens
const SUCCESS_SCREEN_MS = 1000;

// what each state says
const statusCopy = {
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
    const { isSuccess, isError } = useQuery({
        queryKey: ["google-login", code],
        queryFn: () => finishGoogleLogin(code, state),
        retry: false,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });

    // once logged in, show the success screen briefly, then go home
    useEffect(() => {
        if (!isSuccess) {
            return;
        }
        const homeTimer = setTimeout(() => {
            navigate("/", { replace: true });
        }, SUCCESS_SCREEN_MS);
        return () => {
            clearTimeout(homeTimer);
        };
    }, [isSuccess, navigate]);

    // which of the three screens to show
    let status: LoginStatus = "loading";
    if (isError) {
        status = "failed";
    } else if (isSuccess) {
        status = "success";
    }

    return (
        <div className="flex min-h-dvh flex-col bg-white px-6 py-8 font-body text-ink sm:px-10">
            <Logo className="text-[23px]" />

            <main className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[440px]" role={status === "failed" ? "alert" : "status"}>
                    <LoginProgress status={status} />
                    <h1 className="mt-10 font-heading text-4xl leading-[1.05] font-bold tracking-[-1px] sm:text-5xl sm:tracking-[-1.5px]">
                        {statusCopy[status].heading}
                    </h1>
                    <p className="mt-5 text-lg leading-[1.55] text-secondary">{statusCopy[status].text}</p>

                    {status === "failed" && (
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
