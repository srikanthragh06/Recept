import { useAuthMe } from "../../auth/hooks/useAuthMe";

export default function HomePage() {
    const { data: user } = useAuthMe();

    return <p>Logged in as {user?.email}</p>;
}
