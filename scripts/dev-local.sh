#!/usr/bin/env bash
# Runs a command against a private local database, with an environment that cannot reach
# production. Use it for everything that loads Payload: the dev server, builds, the seed, the
# payload CLI.
#
#   scripts/dev-local.sh npm run dev            dev server on http://localhost:3120
#   scripts/dev-local.sh npm run seed           fill the local CMS from src/content
#   scripts/dev-local.sh npm run build          production build against the local database
#   scripts/dev-local.sh npm start              serve that build on http://localhost:3120
#   scripts/dev-local.sh npm run payload migrate:create <name>
#   scripts/dev-local.sh --stop                 stop the local database
#   scripts/dev-local.sh --status               is it running?
#   PP_DB_NAME=pausalni_website_check scripts/dev-local.sh <command>
#                                               the same, against another database in the same
#                                               local cluster (created if missing; see docs/DEPLOY.md)
#
# What it does:
#   - The database is a PostgreSQL 17 cluster in .local/pgdata (git-ignored), created on first use,
#     listening only on 127.0.0.1:54329 (and a socket in .local/run). It is started if it is not
#     running, and stopped again after the command if this run started it (KEEP_DB=1 keeps it).
#   - The command gets DATABASE_URL for that database and safe values for everything else: a fixed
#     development PAYLOAD_SECRET, no SMTP (no email is ever sent), no S3 (uploads stay on disk).
#     Values set here win over .env and .env.local: Next.js, the payload CLI (@next/env) and the
#     seed (which reads no .env file) only fill in variables that are not set at all, and an empty
#     string counts as set.
#   - PORT defaults to 3120 (PP_PORT=... to change it); Next.js reads PORT, so no -p is needed.
#   - The database name defaults to pausalni_website_dev (PP_DB_NAME=... for another local one,
#     letters, digits and underscores only).

set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PG_BIN="${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}"
PGDATA="$REPO/.local/pgdata"
PGRUN="$REPO/.local/run"
PGLOG="$REPO/.local/postgres.log"
PGPORT=54329
DB_NAME="${PP_DB_NAME:-pausalni_website_dev}"
DB_USER=postgres

die() { echo "dev-local: $*" >&2; exit 1; }

[[ "$DB_NAME" =~ ^[a-z0-9_]+$ ]] || die "PP_DB_NAME must be lower-case letters, digits and underscores."

[ -x "$PG_BIN/pg_ctl" ] || die "PostgreSQL 17 not found in $PG_BIN (brew install postgresql@17, or set PG_BIN)."

pg_running() { "$PG_BIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; }

case "${1:-}" in
  --stop)
    if pg_running; then "$PG_BIN/pg_ctl" -D "$PGDATA" -m fast -w stop >/dev/null && echo "dev-local: database stopped"; else echo "dev-local: database not running"; fi
    exit 0 ;;
  --status)
    if pg_running; then echo "dev-local: database running on 127.0.0.1:$PGPORT ($PGDATA)"; else echo "dev-local: database not running"; fi
    exit 0 ;;
  ""|-h|--help)
    sed -n '2,28p' "$0" | sed 's/^# \{0,1\}//'
    exit 0 ;;
esac

started_here=0

if ! pg_running; then
  if lsof -nP -iTCP:"$PGPORT" -sTCP:LISTEN >/dev/null 2>&1; then
    die "port $PGPORT is taken by another process; not starting a second database there."
  fi
  mkdir -p "$PGRUN"
  if [ ! -f "$PGDATA/PG_VERSION" ]; then
    echo "dev-local: creating the local database cluster in $PGDATA"
    mkdir -p "$PGDATA"
    "$PG_BIN/initdb" -D "$PGDATA" -U "$DB_USER" --auth=trust --encoding=UTF8 --no-locale >/dev/null
    cat >> "$PGDATA/postgresql.conf" <<EOF

# dev-local.sh: private development cluster, reachable only from this machine.
listen_addresses = '127.0.0.1'
port = $PGPORT
unix_socket_directories = '$PGRUN'
max_connections = 40
shared_buffers = 32MB
synchronous_commit = off
EOF
  fi
  "$PG_BIN/pg_ctl" -D "$PGDATA" -l "$PGLOG" -w start >/dev/null || die "the database did not start; see $PGLOG"
  started_here=1
fi

stop_if_started() {
  if [ "$started_here" = 1 ] && [ "${KEEP_DB:-0}" != 1 ]; then
    "$PG_BIN/pg_ctl" -D "$PGDATA" -m fast -w stop >/dev/null 2>&1 || true
  fi
}
trap stop_if_started EXIT

if ! "$PG_BIN/psql" -h 127.0.0.1 -p "$PGPORT" -U "$DB_USER" -d postgres -tAc \
  "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1; then
  "$PG_BIN/createdb" -h 127.0.0.1 -p "$PGPORT" -U "$DB_USER" "$DB_NAME"
fi

PORT="${PP_PORT:-3120}"

export DATABASE_URL="postgres://$DB_USER@127.0.0.1:$PGPORT/$DB_NAME"
export PAYLOAD_SECRET="local-development-secret-not-for-production-0001"
export REVALIDATE_SECRET="local-development-revalidate-secret"
export PORT
export NEXT_PUBLIC_SITE_URL="http://localhost:$PORT"
export SITE_URL="http://localhost:$PORT"
export NEXT_TELEMETRY_DISABLED=1
# No email: the contact form stores messages and skips sending.
export SMTP_HOST="" SMTP_PORT="" SMTP_SECURE="" SMTP_USER="" SMTP_PASS="" SMTP_FROM="" CONTACT_EMAIL=""
# No S3: uploads go to the local media/ folder.
export S3_BUCKET="" S3_REGION="" S3_ENDPOINT="" AWS_ACCESS_KEY_ID="" AWS_SECRET_ACCESS_KEY=""
# First admin for the local CMS (created by the seed only when the database has no users).
export SEED_ADMIN_EMAIL="${SEED_ADMIN_EMAIL:-admin@example.com}"
export SEED_ADMIN_PASSWORD="${SEED_ADMIN_PASSWORD:-local-dev-only}"
export TRUST_PROXY_HOPS="${TRUST_PROXY_HOPS:-2}"
unset ALLOW_REMOTE_DEV_DB REVALIDATE_ORIGIN

cd "$REPO"
set +e
"$@"
status=$?
set -e
exit "$status"
