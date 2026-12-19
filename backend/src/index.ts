import { serve } from "@hono/node-server";
import { Hono } from "hono";
import type { HealthResponse } from "@recept/shared";

const app = new Hono();

app.get("/health", (c) => {
    return c.json<HealthResponse>({ status: "ok" });
});

serve({ fetch: app.fetch, port: 3000 }, (info) => {
    console.log(`Server running on http://localhost:${info.port}`);
});
