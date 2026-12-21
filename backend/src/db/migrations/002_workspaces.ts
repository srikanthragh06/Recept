import { type Kysely, sql } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
    // one row per business; the slug is its name in the URL
    await db.schema
        .createTable("workspaces")
        .addColumn("id", "uuid", (col) => col.primaryKey().defaultTo(sql`uuidv7()`))
        .addColumn("name", "text", (col) => col.notNull())
        .addColumn("slug", "text", (col) => col.notNull().unique())
        .addColumn("created_at", "timestamptz", (col) => col.notNull().defaultTo(sql`now()`))
        .execute();

    // one row per user in a workspace, with their role there
    await db.schema
        .createTable("memberships")
        .addColumn("workspace_id", "uuid", (col) => col.notNull().references("workspaces.id").onDelete("cascade"))
        .addColumn("user_id", "uuid", (col) => col.notNull().references("users.id").onDelete("cascade"))
        .addColumn("role", "text", (col) => col.notNull().check(sql`role in ('admin', 'member')`))
        .addColumn("created_at", "timestamptz", (col) => col.notNull().defaultTo(sql`now()`))
        .addPrimaryKeyConstraint("memberships_pkey", ["workspace_id", "user_id"])
        .execute();

    // to list the workspaces of one user
    await db.schema.createIndex("memberships_user_id_idx").on("memberships").column("user_id").execute();

    // one row per invite link; only the hash of its token is stored
    await db.schema
        .createTable("invites")
        .addColumn("id", "uuid", (col) => col.primaryKey().defaultTo(sql`uuidv7()`))
        .addColumn("workspace_id", "uuid", (col) => col.notNull().references("workspaces.id").onDelete("cascade"))
        .addColumn("role", "text", (col) => col.notNull().check(sql`role in ('admin', 'member')`))
        .addColumn("label", "text")
        .addColumn("token_hash", "text", (col) => col.notNull().unique())
        .addColumn("created_by", "uuid", (col) => col.notNull().references("users.id").onDelete("cascade"))
        .addColumn("expires_at", "timestamptz", (col) => col.notNull())
        .addColumn("used_at", "timestamptz")
        .addColumn("revoked_at", "timestamptz")
        .addColumn("created_at", "timestamptz", (col) => col.notNull().defaultTo(sql`now()`))
        .execute();

    // to list the pending invites of one workspace
    await db.schema.createIndex("invites_workspace_id_idx").on("invites").column("workspace_id").execute();
}

// drop in reverse order, because the other tables point to workspaces
export async function down(db: Kysely<any>): Promise<void> {
    await db.schema.dropTable("invites").execute();
    await db.schema.dropTable("memberships").execute();
    await db.schema.dropTable("workspaces").execute();
}
