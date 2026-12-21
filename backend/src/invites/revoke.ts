import type { Kysely, Transaction } from "kysely";
import type { Database } from "../db/schema.ts";

// a link made before someone was removed, or left, no longer works for them
export async function wasRemovedAfterInvite(database: Kysely<Database>, tokenHash: string, userId: string) {
    // select memberships.user_id
    // from invites
    // inner join memberships on memberships.workspace_id = invites.workspace_id
    // where invites.token_hash = ? and memberships.user_id = ?
    //     and memberships.removed_at >= invites.created_at
    const laterRemoval = await database
        .selectFrom("invites")
        .innerJoin("memberships", "memberships.workspace_id", "invites.workspace_id")
        .select("memberships.user_id")
        .where("invites.token_hash", "=", tokenHash)
        .where("memberships.user_id", "=", userId)
        .whereRef("memberships.removed_at", ">=", "invites.created_at")
        .executeTakeFirst();
    return laterRemoval !== undefined;
}

// someone who stops being an admin must not get back in through their own links
export async function revokeInvitesCreatedBy(trx: Transaction<Database>, workspaceId: string, creatorId: string) {
    // update invites set revoked_at = ?
    // where workspace_id = ? and created_by = ? and used_at is null and revoked_at is null
    await trx
        .updateTable("invites")
        .set({ revoked_at: new Date() })
        .where("workspace_id", "=", workspaceId)
        .where("created_by", "=", creatorId)
        .where("used_at", "is", null)
        .where("revoked_at", "is", null)
        .execute();
}
