import type { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
    // a removed or departed member keeps their row; empty means still a member
    await db.schema.alterTable("memberships").addColumn("removed_at", "timestamptz").execute();
}

export async function down(db: Kysely<any>): Promise<void> {
    await db.schema.alterTable("memberships").dropColumn("removed_at").execute();
}
