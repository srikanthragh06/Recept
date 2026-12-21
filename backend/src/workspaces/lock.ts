import type { WorkspaceRole } from "@recept/shared";
import type { Transaction } from "kysely";
import type { Database } from "../db/schema.ts";

// makes membership changes in one workspace wait for each other, then reads the caller's role again
export async function lockWorkspaceAndGetRole(
    trx: Transaction<Database>,
    workspaceId: string,
    userId: string,
): Promise<WorkspaceRole | undefined> {
    // hold the workspace row until the transaction ends
    // select id from workspaces
    // where id = ?
    // for update
    await trx.selectFrom("workspaces").select("id").where("id", "=", workspaceId).forUpdate().execute();

    // the role may have changed while waiting
    // select role from memberships
    // where workspace_id = ? and user_id = ? and removed_at is null
    const membership = await trx
        .selectFrom("memberships")
        .select("role")
        .where("workspace_id", "=", workspaceId)
        .where("user_id", "=", userId)
        .where("removed_at", "is", null)
        .executeTakeFirst();
    return membership?.role;
}
