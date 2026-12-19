import { promises as fs } from "node:fs";
import path from "node:path";
import { FileMigrationProvider, Migrator } from "kysely/migration";
import { db } from "./index.ts";

// reads the migration files from the migrations folder
const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
        fs,
        path,
        migrationFolder: path.join(import.meta.dirname, "migrations"),
    }),
});

// apply every migration that has not run yet
const { error: migrationError, results: migrationResults } =
    await migrator.migrateToLatest();

// report what ran
for (const migrationResult of migrationResults ?? []) {
    console.log(
        `${migrationResult.migrationName}: ${migrationResult.status}`,
    );
}

// a non-zero exit code tells the caller it failed
if (migrationError) {
    console.error("Migration failed:", migrationError);
    process.exitCode = 1;
}

// close the connections so the script can exit
await db.destroy();
