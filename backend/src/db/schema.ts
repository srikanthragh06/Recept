import type { WorkspaceRole } from "@recept/shared";
import type { ColumnType, Generated } from "kysely";

// set by the database, never updated
type CreatedAt = ColumnType<Date, never, never>;

// the sign-in services a user can have an account with
type AuthProvider = "google";

// one entry per table, added along with its migration
export interface Database {
    users: {
        id: Generated<string>;
        email: string;
        name: string | null;
        avatar_url: string | null;
        created_at: CreatedAt;
    };
    auth_accounts: {
        provider: AuthProvider;
        provider_account_id: string;
        user_id: string;
        created_at: CreatedAt;
    };
    sessions: {
        token_hash: string;
        user_id: string;
        expires_at: Date;
        created_at: CreatedAt;
    };
    workspaces: {
        id: Generated<string>;
        name: string;
        slug: string;
        created_at: CreatedAt;
    };
    memberships: {
        workspace_id: string;
        user_id: string;
        role: WorkspaceRole;
        created_at: CreatedAt;
        // empty while a member; never given on insert
        removed_at: ColumnType<Date | null, never, Date | null>;
    };
    invites: {
        id: Generated<string>;
        workspace_id: string;
        role: WorkspaceRole;
        label: string | null;
        token_hash: string;
        created_by: string;
        expires_at: Date;
        used_at: Date | null;
        revoked_at: Date | null;
        created_at: CreatedAt;
    };
}
