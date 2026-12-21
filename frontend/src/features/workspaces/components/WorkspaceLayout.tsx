import { Outlet, useParams } from "react-router";
import Sidebar from "./Sidebar";

// wraps every /w/:slug page
export default function WorkspaceLayout() {
    const { slug = "" } = useParams();

    return (
        <div className="flex min-h-dvh">
            <Sidebar slug={slug} />
            {/* the current page goes here */}
            <Outlet />
        </div>
    );
}
