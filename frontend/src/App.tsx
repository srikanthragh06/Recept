import { Route, Routes } from "react-router";
import LoginPage from "./auth/LoginPage";
import RequireAuth from "./auth/RequireAuth";
import HomePage from "./home/HomePage";

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />

            {/* everything inside needs a logged-in user */}
            <Route element={<RequireAuth />}>
                <Route path="/" element={<HomePage />} />
            </Route>
        </Routes>
    );
}
