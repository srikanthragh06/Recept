import { Route, Routes } from "react-router";
import GoogleCallbackPage from "../features/auth/pages/GoogleCallbackPage";
import LoginPage from "../features/auth/pages/LoginPage";
import HomePage from "../features/home/pages/HomePage";
import WorkspaceLayout from "../features/workspaces/components/WorkspaceLayout";
import NewWorkspacePage from "../features/workspaces/pages/NewWorkspacePage";
import WorkspaceRedirectPage from "../features/workspaces/pages/WorkspaceRedirectPage";
import RequireAuth from "./RequireAuth";

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
                path="/auth/google/callback"
                element={<GoogleCallbackPage />}
            />

            {/* everything inside needs a logged-in user */}
            <Route element={<RequireAuth />}>
                <Route path="/" element={<WorkspaceRedirectPage />} />
                <Route path="/new" element={<NewWorkspacePage />} />
                <Route path="/w/:slug" element={<WorkspaceLayout />}>
                    <Route index element={<HomePage />} />
                </Route>
            </Route>
        </Routes>
    );
}
