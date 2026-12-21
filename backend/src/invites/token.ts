import { createHash, randomBytes } from "node:crypto";

// how long an invite link works: 7 days
export const INVITE_SECONDS = 60 * 60 * 24 * 7;

// goes into the invite link
export function createInviteToken() {
    return randomBytes(32).toString("base64url");
}

// only the hash is stored, so a leaked database holds no usable links
export function hashInviteToken(inviteToken: string) {
    return createHash("sha256").update(inviteToken).digest("hex");
}
