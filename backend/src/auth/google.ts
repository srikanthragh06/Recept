import { z } from "zod";
import { env } from "../env.ts";

const tokenSchema = z.object({ id_token: z.string() });

const profileSchema = z.object({
    sub: z.string(),
    email: z.string(),
    email_verified: z.boolean(),
    name: z.string().optional(),
    picture: z.string().optional(),
});

// returns null when Google rejects the code
export async function fetchGoogleProfile(code: string, verifier: string) {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        body: new URLSearchParams({
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            redirect_uri: env.GOOGLE_REDIRECT_URI,
            grant_type: "authorization_code",
            code,
            code_verifier: verifier,
        }),
    });
    if (!tokenResponse.ok) {
        const details = await tokenResponse.text();
        // 400 means Google rejected this code
        if (tokenResponse.status === 400) {
            console.error("Google rejected the code:", details);
            return null;
        }
        throw new Error(
            `Google token exchange failed: ${tokenResponse.status} ${details}`,
        );
    }
    const { id_token } = tokenSchema.parse(await tokenResponse.json());

    // no signature check needed: the token came straight from Google over HTTPS
    const payload = id_token.split(".")[1];
    const profileJson = Buffer.from(payload, "base64url").toString();
    return profileSchema.parse(JSON.parse(profileJson));
}
