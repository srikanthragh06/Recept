import { z } from "zod";
import { env } from "../env.ts";

const tokenResponseSchema = z.object({ id_token: z.string() });

const googleProfileSchema = z.object({
    sub: z.string(),
    email: z.string(),
    email_verified: z.boolean(),
    name: z.string().optional(),
    picture: z.string().optional(),
});

// returns null when Google rejects the code
export async function fetchGoogleProfile(code: string, verifier: string) {
    // trade the one-time code for a token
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
        const errorDetails = await tokenResponse.text();
        // 400 means Google rejected this code
        if (tokenResponse.status === 400) {
            console.error("Google rejected the code:", errorDetails);
            return null;
        }
        // anything else is our problem or Google's
        throw new Error(
            `Google token exchange failed: ${tokenResponse.status} ${errorDetails}`,
        );
    }
    const { id_token: idToken } = tokenResponseSchema.parse(
        await tokenResponse.json(),
    );

    // the user's details are the middle part of the token
    // no signature check needed: the token came straight from Google over HTTPS
    const encodedProfile = idToken.split(".")[1];
    const profileJson = Buffer.from(encodedProfile, "base64url").toString();
    return googleProfileSchema.parse(JSON.parse(profileJson));
}
