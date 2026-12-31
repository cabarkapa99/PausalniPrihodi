# pausalni-prihodi.com

The public website of Paušalni Prihodi, the invoicing app for Serbian lump-sum entrepreneurs
("paušalci") that keeps the two income limits in view. The app itself lives at
app.pausalni-prihodi.com (repository `uwitbg/pausalni-prihodi`); this repository is only the
website: the landing page, pricing (`/cene`), the limit calculator (`/kalkulator`), guides
(`/vodici`) and the legal pages (`/privacy`, `/terms`, `/cookies`, `/refund`), in Serbian.

`PRODUCT.md` says what the app does and what the site must not claim.

Stack: Next.js 15 (App Router) with Payload CMS 3 embedded (admin at `/admin`), PostgreSQL,
React 19, plain CSS.

## Database warning

**Never run the site, Payload or the seed against the production database from a development
machine.** This repository's `.env` files have pointed at production before, and an earlier
development run pushed its schema into it. Payload no longer pushes (the schema comes from
migrations), but a development server or the seed can still write content.

The Payload config refuses to start outside production when `DATABASE_URL` is not a local database
(`src/lib/db-guard.ts`); `ALLOW_REMOTE_DEV_DB=1` overrides that for one command, on purpose only.
Use `scripts/dev-local.sh` for everything.

## Run it locally

Requirements: Node 22 or newer, PostgreSQL 17 from Homebrew (`brew install postgresql@17`).

```sh
npm ci
scripts/dev-local.sh npm run payload migrate   # first time: build the local schema
scripts/dev-local.sh npm run seed              # first time: fill the local CMS from src/content
scripts/dev-local.sh npm run dev               # http://localhost:3120, admin at /admin
```

`scripts/dev-local.sh <command>` starts a private PostgreSQL cluster in `.local/pgdata` (created on
first use, listening only on 127.0.0.1:54329), runs the command with a safe environment (local
`DATABASE_URL`, a development `PAYLOAD_SECRET`, no SMTP so no email is sent, no S3 so uploads stay
on disk, `PORT=3120`) and stops the database again afterwards if it started it. Values it sets win
over `.env` files. `PP_PORT=3200` picks another port, `KEEP_DB=1` leaves the database running,
`scripts/dev-local.sh --stop` stops it, `PP_DB_NAME=<name>` uses another database in the same
local cluster. The seed creates a local admin `admin@example.com` /
`local-dev-only` (override with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

Other commands:

```sh
npm test                                     # unit tests (vitest)
npm run typecheck                            # tsc --noEmit
scripts/dev-local.sh npm run build           # production build
scripts/dev-local.sh npm start               # serve it on http://localhost:3120
scripts/dev-local.sh npm run payload:types   # after changing collections or globals
scripts/dev-local.sh npm run payload migrate:create <name>   # ... and a migration for it
SHOW_DRAFTS=1 scripts/dev-local.sh npm run build   # a build that includes unpublished guides
scripts/dev-local.sh npm run seed -- --dry-run
```

## How content flows

One source of truth, in the repository; the CMS is an editable copy that nothing overwrites.

- `src/content/` holds the copy: TypeScript for structured text (`site.ts`, `landing.ts`,
  `pricing.ts`, `faq.ts`, `calculator.ts`), Markdown for guides (`guides/<slug>.md`, metadata in
  `guides/index.ts`) and legal pages (`legal/<slug>.md`, metadata in `legal/index.ts`). Draft copy
  is marked `[NACRT]`.
- The CMS has the same fields: globals `site-settings`, `landing`, `pricing`, `faq`, `calculator`;
  collections `legal-pages`, `guides`, plus `users`, `media` and `contact-submissions`.
- Pages read the CMS and fall back to `src/content` field by field (`src/lib/content.ts`): an empty
  CMS field, a missing document or an unreachable database all show the repository copy.
- `npm run seed` copies the repository copy into the CMS only where the CMS has nothing (a global
  never saved, a legal page or guide whose slug does not exist). `--force <name>` replaces one item
  on purpose. See the top of `scripts/seed.ts`.
- Saving in `/admin` refreshes the site through `/api/revalidate` (needs `REVALIDATE_SECRET`);
  otherwise pages refresh every 12 hours.
- Guides are shown on the live site only when `published` is set; development shows drafts too.

Changing copy: edit `src/content` and commit. If the CMS already holds that item, the CMS copy wins
until an editor changes it there or someone runs the seed with `--force`.

## Deployment

Coolify on UWIT's VPS builds the `Dockerfile` (Next.js standalone output, Node 22) using
`docker-compose.yaml`; Cloudflare, then the nginx edge, then Coolify's Traefik sit in front. The
CMS database is PostgreSQL on Neon; uploaded media go to S3 under the `website-media/` prefix.
Environment variables are listed in `.env.example` and set in Coolify.

No environment pushes schema changes: the schema comes from the migrations in `src/migrations`,
which production runs when the server starts. `docs/DEPLOY.md` describes the cut-over of the
production database that must happen before this schema goes live.

## The design

The site is set in one visual world ("Traka"): the year as a strip of film, in tape-flag orange,
black and white windows, set in Sofia Sans. Styles are plain CSS in `src/styles` (no Tailwind);
the strip, the calculator and the contact form are the only client components
(`src/components/rail`, `src/components/calculator`, `src/components/landing/ContactForm.tsx`).
The limits arithmetic is `src/lib/limits.ts`, the calculator's `src/lib/calculator.ts`; both are
unit-tested.
