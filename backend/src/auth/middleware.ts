import type { User } from "@recept/shared";
import { getCookie } from "hono/cookie";
import { defineMiddleware } from "hono/handler";
import { findSessionUser } from "./session.ts";

export const requireAuth = defineMiddleware<{ Variables: { user: User } }>(async (c, next) => {
    // read the session cookie and find who it belongs to
    const sessionToken = getCookie(c, "session");
    const user = sessionToken ? await findSessionUser(sessionToken) : undefined;

    // stop here if nobody is logged in
    if (!user) {
        return c.json({ message: "Not logged in" }, 401);
    }

    // hand the user to the route
    c.set("user", user);
    await next();
});
