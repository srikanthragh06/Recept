import { FcGoogle } from "react-icons/fc";
import Logo from "../../../components/Logo";
import ExampleConversation from "../components/ExampleConversation";
import { startGoogleLogin } from "../google";

export default function LoginPage() {
    return (
        <div className="flex min-h-dvh font-body text-ink">
            {/* left: the login form */}
            <main className="flex flex-1 flex-col justify-between bg-white px-6 py-8 lg:px-[8%] lg:py-12">
                <Logo className="text-[26px]" />

                <div className="mx-auto w-full max-w-[400px] py-10 lg:mx-0">
                    <h1 className="font-heading text-[56px] leading-none font-bold tracking-[-2px] lg:text-[72px] lg:tracking-[-2.5px]">
                        Log in
                    </h1>
                    <p className="mt-6 text-[19px] leading-[1.55] text-secondary">
                        Your front desk for WhatsApp, Instagram and phone calls, run by AI agents you build yourself.
                    </p>
                    <button
                        type="button"
                        onClick={startGoogleLogin}
                        className="mt-9 flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border-[1.5px] border-ink text-[17px] font-semibold hover:bg-hover focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                    >
                        <FcGoogle className="size-5" aria-hidden />
                        Continue with Google
                    </button>
                </div>

                <p className="text-sm text-muted sm:text-center lg:text-left">Agents answer. Your team steps in when it matters.</p>
            </main>

            {/* right: the example chat, left out on narrow screens */}
            <aside className="hidden w-1/2 flex-col justify-center bg-ink py-14 pr-12 pl-20 lg:flex">
                <ExampleConversation />
            </aside>
        </div>
    );
}
