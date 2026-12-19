import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sql } from "kysely";
import { googleCallbackSchema, type User } from "@recept/shared";
import { db } from "../db/index.ts";
import { env } from "../env.ts";
import { validateJson } from "../lib/validate.ts";
import { fetchGoogleProfile } from "./google.ts";
import { requireAuth } from "./middleware.ts";
import { createSession, deleteSession, SESSION_SECONDS } from "./session.ts";

const cookieOptions = {
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
    secure: env.NODE_ENV === "production",
} as const;

export const authRouter = new Hono();

// only JSON bodies are read, so other sites can't log a user in without a CORS preflight
authRouter.post(
    "/google/callback",
    validateJson(googleCallbackSchema),
    async (c) => {
        const { code, verifier } = c.req.valid("json");

        // ask Google who this code belongs to
        const googleProfile = await fetchGoogleProfile(code, verifier);
        if (!googleProfile?.email_verified) {
            return c.json({ message: "Google login failed" }, 401);
        }

        // has this Google account logged in before?
        const googleAccount = await db
            .selectFrom("auth_accounts")
            .select("user_id")
            .where("provider", "=", "google")
            .where("provider_account_id", "=", googleProfile.sub)
            .executeTakeFirst();
        let userId = googleAccount?.user_id;

        // first time with this Google account
        if (!userId) {
            // the email may already belong to a user
            const userWithSameEmail = await db
                .selectFrom("users")
                .select("id")
                .where(sql`lower(email)`, "=", googleProfile.email.toLowerCase())
                .executeTakeFirst();

            // save the user and the Google account together, or neither
            userId = await db.transaction().execute(async (trx) => {
                let linkedUserId = userWithSameEmail?.id;

                // nobody has this email, so create the user
                if (!linkedUserId) {
                    const newUser = await trx
                        .insertInto("users")
                        .values({
                            email: googleProfile.email,
                            name: googleProfile.name ?? null,
                            avatar_url: googleProfile.picture ?? null,
                        })
                        .returning("id")
                        .executeTakeFirstOrThrow();
                    linkedUserId = newUser.id;
                }

                // attach the Google account to the user
                await trx
                    .insertInto("auth_accounts")
                    .values({
                        provider: "google",
                        provider_account_id: googleProfile.sub,
                        user_id: linkedUserId,
                    })
                    .execute();
                return linkedUserId;
            });
        }

        // log the user in
        const sessionToken = await createSession(userId);
        setCookie(c, "session", sessionToken, {
            ...cookieOptions,
            maxAge: SESSION_SECONDS,
        });
        return c.body(null, 204);
    },
);

// returns the logged-in user
authRouter.get("/me", requireAuth, (c) => {
    return c.json<User>(c.get("user"));
});

authRouter.post("/logout", async (c) => {
    // end the session in the database, if there is one
    const sessionToken = getCookie(c, "session");
    if (sessionToken) {
        await deleteSession(sessionToken);
    }

    // remove the cookie from the browser
    deleteCookie(c, "session", cookieOptions);
    return c.body(null, 204);
});
