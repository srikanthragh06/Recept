import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { sql } from "kysely";
import type { HealthResponse } from "@recept/shared";
import { db } from "./db.ts";

const app = new Hono();

app.get("/health", (c) => {
    return c.json<HealthResponse>({ status: "ok" });
});

// the pool connects lazily, so run a query now to fail at startup
try {
    await sql`select 1`.execute(db);
    console.log("Database connected");
} catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
}

serve({ fetch: app.fetch, port: 3000 }, (info) => {
    console.log(`Server running on http://localhost:${info.port}`);
});
