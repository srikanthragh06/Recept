// the workspace this browser used last, so "/" can open it again
const LAST_WORKSPACE_KEY = "lastWorkspaceSlug";

export function getLastWorkspaceSlug() {
    return localStorage.getItem(LAST_WORKSPACE_KEY);
}

export function saveLastWorkspaceSlug(slug: string) {
    localStorage.setItem(LAST_WORKSPACE_KEY, slug);
}
