import { useAuthMe } from "../../auth/hooks/useAuthMe";

export default function HomePage() {
    // the logged-in user; RequireAuth has already made sure there is one
    const { data: user } = useAuthMe();

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100">
            <div className="rounded-xl bg-white p-8 text-center shadow-lg">
                <h1 className="text-2xl font-bold text-indigo-600">Recept</h1>
                <p className="mt-2 text-slate-600">Logged in as {user?.email}</p>
            </div>
        </main>
    );
}
