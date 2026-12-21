import { type Kysely, sql } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
    // one row per person
    await db.schema
        .createTable("users")
        .addColumn("id", "uuid", (col) => col.primaryKey().defaultTo(sql`uuidv7()`))
        .addColumn("email", "text", (col) => col.notNull())
        .addColumn("name", "text")
        .addColumn("avatar_url", "text")
        .addColumn("created_at", "timestamptz", (col) => col.notNull().defaultTo(sql`now()`))
        .execute();

    // one account per email, ignoring case
    await db.schema
        .createIndex("users_email_lower_idx")
        .unique()
        .on("users")
        .expression(sql`lower(email)`)
        .execute();

    // one row per sign-in method of a user
    await db.schema
        .createTable("auth_accounts")
        .addColumn("provider", "text", (col) => col.notNull().check(sql`provider in ('google')`))
        .addColumn("provider_account_id", "text", (col) => col.notNull())
        .addColumn("user_id", "uuid", (col) => col.notNull().references("users.id").onDelete("cascade"))
        .addColumn("created_at", "timestamptz", (col) => col.notNull().defaultTo(sql`now()`))
        .addPrimaryKeyConstraint("auth_accounts_pkey", ["provider", "provider_account_id"])
        .execute();

    await db.schema.createIndex("auth_accounts_user_id_idx").on("auth_accounts").column("user_id").execute();

    // one row per logged-in browser
    await db.schema
        .createTable("sessions")
        .addColumn("token_hash", "text", (col) => col.primaryKey())
        .addColumn("user_id", "uuid", (col) => col.notNull().references("users.id").onDelete("cascade"))
        .addColumn("expires_at", "timestamptz", (col) => col.notNull())
        .addColumn("created_at", "timestamptz", (col) => col.notNull().defaultTo(sql`now()`))
        .execute();

    await db.schema.createIndex("sessions_user_id_idx").on("sessions").column("user_id").execute();
}

// drop in reverse order, because the other tables point to users
export async function down(db: Kysely<any>): Promise<void> {
    await db.schema.dropTable("sessions").execute();
    await db.schema.dropTable("auth_accounts").execute();
    await db.schema.dropTable("users").execute();
}
