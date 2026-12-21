import { Route, Routes } from "react-router";
import GoogleCallbackPage from "../features/auth/pages/GoogleCallbackPage";
import LoginPage from "../features/auth/pages/LoginPage";
import HomePage from "../features/home/pages/HomePage";
import RequireAuth from "./RequireAuth";

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />

            {/* everything inside needs a logged-in user */}
            <Route element={<RequireAuth />}>
                <Route path="/" element={<HomePage />} />
            </Route>
        </Routes>
    );
}
