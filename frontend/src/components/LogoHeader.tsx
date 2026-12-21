import { Link } from "react-router";
import { useLogout } from "../features/auth/hooks/useLogout";
import Logo from "./Logo";

// the top bar of a signed-in page that has no sidebar
export default function LogoHeader() {
    const { mutate: logout } = useLogout();

    return (
        <header className="flex items-center justify-between">
            {/* the logo leads back to a workspace, for people who already have one */}
            <Link to="/" className="rounded focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus">
                <Logo className="text-[23px]" />
            </Link>
            <button
                type="button"
                onClick={() => {
                    logout();
                }}
                className="cursor-pointer text-[15px] font-semibold underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
            >
                Log out
            </button>
        </header>
    );
}
