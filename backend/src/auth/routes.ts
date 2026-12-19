import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sql } from "kysely";
import { googleCallbackSchema, type User } from "@recept/shared";
import { db } from "../db.ts";
import { env } from "../env.ts";
import { validateJson } from "../validate.ts";
import { fetchGoogleProfile } from "./google.ts";
import {
    createSession,
    deleteSession,
    findSessionUser,
    SESSION_SECONDS,
} from "./session.ts";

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

        const profile = await fetchGoogleProfile(code, verifier);
        if (!profile?.email_verified) {
            return c.json({ message: "Google login failed" }, 401);
        }

        const googleAccount = await db
            .selectFrom("auth_accounts")
            .select("user_id")
            .where("provider", "=", "google")
            .where("provider_account_id", "=", profile.sub)
            .executeTakeFirst();
        let userId = googleAccount?.user_id;

        if (!userId) {
            const userWithSameEmail = await db
                .selectFrom("users")
                .select("id")
                .where(sql`lower(email)`, "=", profile.email.toLowerCase())
                .executeTakeFirst();
            userId = await db.transaction().execute(async (trx) => {
                let linkedUserId = userWithSameEmail?.id;

                if (!linkedUserId) {
                    const newUser = await trx
                        .insertInto("users")
                        .values({
                            email: profile.email,
                            name: profile.name ?? null,
                            avatar_url: profile.picture ?? null,
                        })
                        .returning("id")
                        .executeTakeFirstOrThrow();
                    linkedUserId = newUser.id;
                }

                await trx
                    .insertInto("auth_accounts")
                    .values({
                        provider: "google",
                        provider_account_id: profile.sub,
                        user_id: linkedUserId,
                    })
                    .execute();
                return linkedUserId;
            });
        }

        const token = await createSession(userId);
        setCookie(c, "session", token, {
            ...cookieOptions,
            maxAge: SESSION_SECONDS,
        });
        return c.body(null, 204);
    },
);

authRouter.get("/me", async (c) => {
    const token = getCookie(c, "session");
    const user = token ? await findSessionUser(token) : undefined;
    if (!user) return c.json({ message: "Not logged in" }, 401);
    return c.json<User>(user);
});

authRouter.post("/logout", async (c) => {
    const token = getCookie(c, "session");
    if (token) await deleteSession(token);
    deleteCookie(c, "session", cookieOptions);
    return c.body(null, 204);
});
