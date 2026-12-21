import { Kysely, PostgresDialect, sql } from "kysely";
import pg from "pg";
import { env } from "../env.ts";
import type { Database } from "./schema.ts";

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
