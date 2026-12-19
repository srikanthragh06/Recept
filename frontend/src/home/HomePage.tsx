import { useUser } from "../auth/useUser";

export default function HomePage() {
    const { data: user } = useUser();

    return <p>Logged in as {user?.email}</p>;
}
