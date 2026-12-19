import { useAuthMe } from "../auth/useAuthMe";

export default function HomePage() {
    const { data: user } = useAuthMe();

    return <p>Logged in as {user?.email}</p>;
}
