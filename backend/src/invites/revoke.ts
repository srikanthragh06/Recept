import type { Transaction } from "kysely";
import type { Database } from "../db/schema.ts";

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
