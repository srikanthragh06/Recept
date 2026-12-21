import { randomBytes } from "node:crypto";

// nine random letters and digits
function randomSuffix() {
    // 5 bytes make 10 characters, so drop the last one
    return randomBytes(5).toString("hex").slice(0, 9);
}

// "Smile Dental" becomes "smile-dental"
export function slugFromName(name: string) {
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    // a name with no English letters or digits leaves nothing, so use a random slug
    if (!slug) {
        return randomSuffix();
    }
    return slug;
}

// for when the plain slug is already taken
export function slugWithSuffix(slug: string) {
    return `${slug}-${randomSuffix()}`;
}
