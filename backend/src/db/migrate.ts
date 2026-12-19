import { promises as fs } from "node:fs";
import path from "node:path";
import { FileMigrationProvider, Migrator } from "kysely/migration";
import { db } from "./index.ts";

const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
        fs,
        path,
        migrationFolder: path.join(import.meta.dirname, "migrations"),
    }),
});

const { error, results } = await migrator.migrateToLatest();

for (const result of results ?? []) {
    console.log(`${result.migrationName}: ${result.status}`);
}

if (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
}

await db.destroy();
