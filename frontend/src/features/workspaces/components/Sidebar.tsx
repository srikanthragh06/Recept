import { Link } from "react-router";
import Logo from "../../../components/Logo";

// the black panel on the left of a workspace page
export default function Sidebar({ slug }: { slug: string }) {
    return (
        <aside className="w-60 bg-ink p-6 text-white">
            <Link to="/">
                <Logo className="text-[23px]" onDark />
            </Link>
            <Link to={`/w/${slug}`} className="mt-6 block font-semibold">
                Home
            </Link>
            <Link to={`/w/${slug}/members`} className="mt-4 block font-semibold">
                Members
            </Link>
            <Link to={`/w/${slug}/settings`} className="mt-4 block font-semibold">
                Settings
            </Link>
        </aside>
    );
}
