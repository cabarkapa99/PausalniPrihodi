// Refuses to start Payload in development against a database that is not on this machine.
//
// Payload's Postgres adapter pushes schema changes into whatever database it connects to whenever
// NODE_ENV is not "production" (development "push" mode). The repository's .env files have pointed
// at the production Neon database before, so a plain `next dev` could rewrite production's schema.
// This guard makes that impossible: outside production the database must be local, unless the
// developer opts in explicitly with ALLOW_REMOTE_DEV_DB=1.

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export type DatabaseGuardEnv = {
  NODE_ENV?: string;
  DATABASE_URL?: string;
  ALLOW_REMOTE_DEV_DB?: string;
};

/** The host name in a postgres connection string, or null when it cannot be read. */
export function databaseHost(connectionString: string): string | null {
  try {
    const url = new URL(connectionString);
    // postgres:///db?host=/tmp style URLs carry the host in the query string.
    const host = url.hostname || url.searchParams.get("host") || "";
    return host ? host.toLowerCase() : null;
  } catch {
    return null;
  }
}

export function isLocalDatabaseHost(host: string | null): boolean {
  if (!host) return false;
  // A Unix socket directory (host=/tmp or /var/run/postgresql) is local by definition.
  if (host.startsWith("/")) return true;
  return LOCAL_HOSTS.has(host);
}

/** Throws with an explanation when the environment would let Payload push into a remote database. */
export function assertSafeDatabaseUrl(env: DatabaseGuardEnv): void {
  if (env.NODE_ENV === "production") return;
  if (env.ALLOW_REMOTE_DEV_DB === "1") return;

  const url = env.DATABASE_URL ?? "";
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Outside production Payload needs an explicit local database " +
        "(it would otherwise fall back to the default Postgres on this machine and push its schema there). " +
        "Run the site through scripts/dev-local.sh, which starts and points at the private local database.",
    );
  }

  const host = databaseHost(url);
  if (!isLocalDatabaseHost(host)) {
    throw new Error(
      `Refusing to start: DATABASE_URL points at "${host ?? "an unreadable host"}" while NODE_ENV is ` +
        `"${env.NODE_ENV ?? "unset"}". In development Payload pushes schema changes into the database it ` +
        "connects to, which would alter that (possibly production) database. Use scripts/dev-local.sh for a " +
        "local database. If you really mean to work against this remote database in development, set " +
        "ALLOW_REMOTE_DEV_DB=1 for that one command.",
    );
  }
}
