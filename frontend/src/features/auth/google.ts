import type { GoogleCallbackInput } from "@recept/shared";

// bytes as text that is safe to put in a URL
function toBase64Url(bytes: Uint8Array) {
    return btoa(String.fromCharCode(...bytes))
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replaceAll("=", "");
}

// 32 secure random bytes as text
function randomString() {
    return toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
}

// step 1: send the browser to Google
export async function startGoogleLogin() {
    // remember these two, to check the answer when Google sends the browser back
    const state = randomString();
    const verifier = randomString();
    sessionStorage.setItem("oauth_state", state);
    sessionStorage.setItem("oauth_verifier", verifier);

    // Google gets only the hash of the verifier now
    const verifierBytes = new TextEncoder().encode(verifier);
    const verifierHash = await crypto.subtle.digest("SHA-256", verifierBytes);

    // what we ask Google for
    const googleParams = new URLSearchParams({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        redirect_uri: `${window.location.origin}/auth/google/callback`,
        response_type: "code",
        scope: "openid email profile",
        state,
        code_challenge: toBase64Url(new Uint8Array(verifierHash)),
        code_challenge_method: "S256",
    });

    // leave the app and open Google's sign-in page
    window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${googleParams}`);
}

// step 2: give Google's code to the backend, which logs the user in
export async function finishGoogleLogin(code: string | null, state: string | null) {
    // what step 1 saved
    const savedState = sessionStorage.getItem("oauth_state");
    const verifier = sessionStorage.getItem("oauth_verifier");

    // only finish a login that this browser started
    if (!code || !verifier || state !== savedState) {
        throw new Error("This login was not started here, or was cancelled");
    }

    // the backend sets the session cookie on success
    const callbackRequest: GoogleCallbackInput = { code, verifier };
    const response = await fetch("/api/auth/google/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(callbackRequest),
    });
    if (!response.ok) {
        throw new Error(`Google login failed: ${response.status}`);
    }
    return true;
}
