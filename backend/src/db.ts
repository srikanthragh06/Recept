import { Kysely, PostgresDialect } from "kysely";
import pg from "pg";

// one entry per table, added along with its migration
export interface Database {}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// without a listener, a dropped idle connection crashes the process
pool.on("error", (error) => {
    console.error("Database connection lost:", error.message);
});

export const db = new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
});
