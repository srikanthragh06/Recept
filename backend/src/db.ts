import { Kysely, PostgresDialect } from "kysely";
import pg from "pg";

// one entry per table, added along with its migration
export interface Database {}

export const db = new Kysely<Database>({
    dialect: new PostgresDialect({
        pool: new pg.Pool({ connectionString: process.env.DATABASE_URL }),
    }),
});
