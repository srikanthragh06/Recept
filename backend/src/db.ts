import { type ColumnType, type Generated, Kysely, PostgresDialect, sql } from "kysely";
import pg from "pg";
import { env } from "./env.ts";

// set by the database, never updated
type CreatedAt = ColumnType<Date, never, never>;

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
        provider: string;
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
}

const pool = new pg.Pool({ connectionString: env.DATABASE_URL });

// without a listener, a dropped idle connection crashes the process
pool.on("error", (error) => {
    console.error("Database connection lost:", error.message);
});

export const db = new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
});

// the pool connects lazily, so run a query now to fail at startup
export async function checkDatabaseConnection() {
    try {
        await sql`select 1`.execute(db);
        console.log("Database connected");
    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
}
