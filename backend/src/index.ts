// first, so a missing variable stops the server before anything else loads
import "./env.ts";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import type { HealthResponse } from "@recept/shared";
import { authRouter } from "./auth/routes.ts";
import { checkDatabaseConnection } from "./db/index.ts";

const app = new Hono();

app.onError((error, c) => {
    // expected errors, such as malformed JSON, keep their own status
    if (error instanceof HTTPException) {
        return c.json({ message: error.message }, error.status);
    }
    console.error(error);
    return c.json({ message: "Internal server error" }, 500);
});

app.get("/health", (c) => {
    return c.json<HealthResponse>({ status: "ok" });
});

app.route("/auth", authRouter);

await checkDatabaseConnection();

serve({ fetch: app.fetch, port: 3000 }, (info) => {
    console.log(`Server running on http://localhost:${info.port}`);
});
