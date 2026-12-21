// env comes first, so a missing variable stops the server before anything else loads
import "./env.ts";

import { serve } from "@hono/node-server";
import type { HealthResponse } from "@recept/shared";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

import { authRouter } from "./auth/routes.ts";
import { checkDatabaseConnection } from "./db/index.ts";
import { inviteRouter } from "./invites/routes.ts";
import { workspaceRouter } from "./workspaces/routes.ts";

const app = new Hono();

// ---------- error handling ----------

// every error a route throws ends up here
app.onError((error, c) => {
    // expected errors, such as malformed JSON, keep their own status
    if (error instanceof HTTPException) {
        return c.json({ message: error.message }, error.status);
    }
    console.error(error);
    return c.json({ message: "Internal server error" }, 500);
});

// ---------- routes ----------

// GET /health
app.get("/health", (c) => {
    return c.json<HealthResponse>({ status: "ok" });
});

// /auth/* is written in auth/routes.ts
app.route("/auth", authRouter);

// /workspaces/* is written in workspaces/routes.ts
app.route("/workspaces", workspaceRouter);

// /invites/* is written in invites/routes.ts
app.route("/invites", inviteRouter);

// ---------- startup ----------

// don't accept requests until the database answers
await checkDatabaseConnection();

serve({ fetch: app.fetch, port: 3000 }, (info) => {
    console.log(`Server running on http://localhost:${info.port}`);
});
