// Production migrations, run by Payload when the server starts with NODE_ENV=production
// (see `prodMigrations` in src/payload.config.ts).
//
// Empty on purpose: the schema is still changing during the redesign. Generate the first migration
// with `scripts/dev-local.sh npm run payload migrate:create initial` once the schema is final, and
// read docs/DEPLOY.md before the first deployment that carries a migration. Payload rewrites this
// file whenever it creates a migration.
import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

export const migrations: {
  name: string;
  up: (args: MigrateUpArgs) => Promise<void>;
  down: (args: MigrateDownArgs) => Promise<void>;
}[] = [];
