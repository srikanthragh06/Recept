// the invite link someone opened before logging in, kept while they are away at Google
const INVITE_PATH_KEY = "invitePath";

export function saveInvitePath(invitePath: string) {
    sessionStorage.setItem(INVITE_PATH_KEY, invitePath);
}

// gives the saved link once, then forgets it
export function takeInvitePath() {
    const invitePath = sessionStorage.getItem(INVITE_PATH_KEY);
    sessionStorage.removeItem(INVITE_PATH_KEY);
    return invitePath;
}
