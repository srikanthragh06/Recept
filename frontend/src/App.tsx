import { healthResponseSchema } from "@recept/shared";
import { useQuery } from "@tanstack/react-query";

async function fetchHealth() {
    const res = await fetch("/api/health");
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return healthResponseSchema.parse(await res.json());
}

export default function App() {
    const { data, error, isPending } = useQuery({
        queryKey: ["health"],
        queryFn: fetchHealth,
    });

    if (isPending) return <p>Loading...</p>;
    if (error) return <p>{error.message}</p>;
    return <p>Backend: {data.status}</p>;
}
