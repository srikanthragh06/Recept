import { createHash, randomBytes } from "node:crypto";
import { db } from "../db/index.ts";

export const SESSION_SECONDS = 60 * 60 * 24 * 30;

// only the hash is stored, so a leaked database holds no usable cookies
function hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
    const token = randomBytes(32).toString("base64url");
    await db
        .insertInto("sessions")
        .values({
            token_hash: hashToken(token),
            user_id: userId,
            expires_at: new Date(Date.now() + SESSION_SECONDS * 1000),
        })
        .execute();
    return token;
}

export function findSessionUser(token: string) {
    return db
        .selectFrom("sessions")
        .innerJoin("users", "users.id", "sessions.user_id")
        .select([
            "users.id",
            "users.email",
            "users.name",
            "users.avatar_url as avatarUrl",
        ])
        .where("sessions.token_hash", "=", hashToken(token))
        .where("sessions.expires_at", ">", new Date())
        .executeTakeFirst();
}

export async function deleteSession(token: string) {
    await db
        .deleteFrom("sessions")
        .where("token_hash", "=", hashToken(token))
        .execute();
}
