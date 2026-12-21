import { Route, Routes } from "react-router";
import GoogleCallbackPage from "../features/auth/pages/GoogleCallbackPage";
import LoginPage from "../features/auth/pages/LoginPage";
import HomePage from "../features/home/pages/HomePage";
import WorkspaceLayout from "../features/workspaces/components/WorkspaceLayout";
import InvitePage from "../features/workspaces/pages/InvitePage";
import MembersPage from "../features/workspaces/pages/MembersPage";
import NewWorkspacePage from "../features/workspaces/pages/NewWorkspacePage";
import SettingsPage from "../features/workspaces/pages/SettingsPage";
import WorkspaceRedirectPage from "../features/workspaces/pages/WorkspaceRedirectPage";
import RequireAuth from "./RequireAuth";

export default function AppRoutes() {
    return (
        <Routes>
            {/* logging in */}
            <Route path="/login" element={<LoginPage />} />
            <Route
                path="/auth/google/callback"
                element={<GoogleCallbackPage />}
            />

            {/* everything inside needs a logged-in user */}
            <Route element={<RequireAuth />}>
                <Route path="/" element={<WorkspaceRedirectPage />} />
                <Route path="/new" element={<NewWorkspacePage />} />
                <Route path="/invite/:token" element={<InvitePage />} />
                <Route path="/w/:slug" element={<WorkspaceLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="members" element={<MembersPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                </Route>
            </Route>
        </Routes>
    );
}
