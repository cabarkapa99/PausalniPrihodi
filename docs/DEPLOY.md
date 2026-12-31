# Deploying schema changes and the production database cut-over

Status (23 December 2026): **not done yet, a decision for the owner.** Nothing in this repository
has touched the production database.

## Where things stand

- The production CMS database (Neon) was created by Payload's development-mode "push": someone ran
  the site in development against it. It has no migrations, and its `payload_migrations` table very
  likely holds a row with `batch = -1`, Payload's marker for a pushed database.
- Nothing pushes any more, in production or in development (`push: false` in
  `src/payload.config.ts`). Every database gets its schema from the migrations in `src/migrations`.
  Production runs pending migrations when the server starts with `NODE_ENV=production`
  (`prodMigrations`); a local database is migrated with `scripts/dev-local.sh npm run payload migrate`.
- The first migration is `src/migrations/20261223_035858_initial.ts` (generated 23 December 2026
  from the final schema of the redesign, branch `redesign/traka`). It creates every table from
  scratch, so it fits an empty database (Option A below); it cannot run on the pushed production
  database as it is (Option B).
- This branch changes the schema. It removes the old landing globals (`hero`, `features`,
  `trust-section`, `app-preview`, `social-proof`, `final-cta`, `migration-notice`,
  `contact-info`), reshapes `pricing`, and adds the globals `landing` and `calculator`, the
  `guides` collection, operator fields and footer lines on `site-settings`, `description` on
  `legal-pages` and `notified_at` on `contact-submissions`.

## Launch gate: the app's wave 1 must be live first

The site describes two app behaviours decided on 23 December 2026 and being built now ("wave 1"):
issued invoices (sent and paid) count toward the limits by issue date, and each invoice carries a
flag for whether it counts toward the 8.000.000 RSD limit (domestic clients yes, foreign companies
no). Today the app counts paid invoices in its main figure and filters the 8.000.000 RSD total by
currency. **The site may go live only after the app release that ships wave 1.** These sentences
depend on it:

| File | Where | Sentence that depends on wave 1 |
|---|---|---|
| `src/content/landing.ts` | section `limiti`, last sentence | "Aplikacija oba zbira računa po datumu izdavanja fakture, a u limit od 8.000.000 RSD ulaze fakture domaćim klijentima, ne i inostranim firmama." |
| `src/content/landing.ts` | section `inostrani`, last sentence | "Fakture inostranim firmama ne ulaze u zbir za limit od 8.000.000 RSD." |
| `src/content/faq.ts` | "Kako aplikacija računa limite?" | "Limit od 8.000.000 RSD računa za poslednjih 365 dana, za fakture domaćim klijentima; fakture inostranim firmama u njega ne ulaze. U iskorišćeno ulaze izdate fakture, poslate i plaćene, i ručno uneti prihodi, a nacrti stoje pored njih kao projekcija." |
| `src/content/rail.ts` | `example.captionApp` (not shown since the calm redesign; check before using it again) | "U aplikaciji isti zbir vidite na stranici Prihodi, gde su plaćene i poslate fakture prikazane odvojeno." (the strip counts paid and sent together, as wave 1 does) |
| `src/content/guides/limiti-za-pausalce.md` | "Kako aplikacija Paušalni Prihodi pomaže" | the whole paragraph (the flag and "U iskorišćeno ulaze izdate fakture, poslate i plaćene"); the guide is unpublished until the owner reviews it |
| `src/content/calculator.ts` | method note | the paragraph "Razlika u odnosu na aplikaciju" from the copy deck was left out because wave 1 removes the difference; before wave 1 it would have to come back |

The same CMS fields hold copies of these sentences after the seed (`landing`, `faq` globals, the
`limiti-za-pausalce` guide). If wave 1 is delayed, change them in `src/content` and the CMS together.

**The invoice sample** on the home page (`src/assets/primer/faktura-minimal.webp`) is the app's own
"Minimal" template from pull request 19 (`fix/invoice-pdf-wording`, commit 05771f6): one "Ukupno za
plaćanje" total and the VAT note, no VAT rows, the "NBS IPS QR" label. The owner's decision on that
commit is pending (he asked to keep the "PDV (0%)" row). If he reverts it, re-render the sample from
the template that ships (provenance and method in `src/assets/primer/faktura-minimal.webp.json`) so
the site shows what the app prints.

**Do not deploy this branch to production before the cut-over.** The pages would still render
(they fall back to `src/content` when the CMS cannot be read), but the admin would fail on the new
globals and the contact form would fail to store messages (its table lacks the new column).

## The first migration, and how it was tested

`scripts/dev-local.sh npm run payload migrate:create initial` wrote
`src/migrations/20261223_035858_initial.ts` and `.json` and `src/migrations/index.ts`. It was tested
on a second, empty database in the same local cluster (`PP_DB_NAME` picks it; `dev-local.sh`
creates it when it is missing):

```sh
export PP_DB_NAME=pausalni_website_check KEEP_DB=1
scripts/dev-local.sh sh -c 'NODE_ENV=production npm run payload migrate'   # 28 tables
scripts/dev-local.sh npm run seed            # no push: fails if the migration missed anything
scripts/dev-local.sh npm run payload migrate:status
scripts/dev-local.sh npm run build           # pages prerender from that database
unset PP_DB_NAME KEEP_DB
dropdb -h 127.0.0.1 -p 54329 -U postgres pausalni_website_check   # PostgreSQL 17 from Homebrew
```

All of it passed. The local development database (`pausalni_website_dev`, built earlier by push)
had the same tables, columns, types, constraints and indexes as the migrated one (compared with
`pg_dump --schema-only`; only column order differed), so it was baselined instead of rebuilt:
its `batch = -1` row was deleted and the initial migration recorded as applied (batch 1).

From now on every schema change gets its own migration: change the config, run
`scripts/dev-local.sh npm run payload migrate:create <name>`, review it, apply it locally with
`scripts/dev-local.sh npm run payload migrate`, commit it. The dev server no longer changes the
schema by itself.

A fresh local database: `scripts/dev-local.sh npm run payload migrate`, then
`scripts/dev-local.sh npm run seed`.

## How to run a command against production

Never from a developer's `.env`. Put the production values in the command itself, take them from
Coolify, and run in production mode so Payload never pushes:

```sh
NODE_ENV=production \
DATABASE_URL='<production URL from Coolify>' \
PAYLOAD_SECRET='<production PAYLOAD_SECRET from Coolify>' \
npm run payload migrate:status
```

The seed refuses any database that is not on this machine unless its host is repeated with
`--remote`; it then switches to production mode itself:

```sh
DATABASE_URL='<URL>' PAYLOAD_SECRET='<secret>' \
SEED_ADMIN_EMAIL='<owner email>' SEED_ADMIN_PASSWORD='<strong password>' \
npm run seed -- --remote <host part of the URL> --dry-run      # then again without --dry-run
```

Prefix the line with a space (so the shell does not keep it in its history) or export the values in
a throwaway shell.

## Option A (recommended): a fresh database built by migrations

1. Create a new database on Neon (a new database in the same project, or a new branch with no
   data). Note its URL.
2. Build the schema: `npm run payload migrate` with the production-mode command above and the new
   URL. This runs `20261223_035858_initial` (tested locally as described above).
3. Fill the content: `npm run seed -- --remote <new host>` (dry run first). It creates the first
   admin from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, the globals, the four legal pages and the
   guides from `src/content`.
4. Copy what only the old database has:
   - **Contact submissions.** With `psql`, from the old database:
     `\copy (select name, email, subject, message, created_at, updated_at from contact_submissions) to 'submissions.csv' csv header`,
     then into the new one:
     `\copy contact_submissions (name, email, subject, message, created_at, updated_at) from 'submissions.csv' csv header`.
     The file holds personal data: keep it off shared folders and delete it afterwards.
   - **Legal pages**, only if they were edited in the old admin after 14 September 2026 (compare
     `updated_at` in `legal_pages`). The repository copy is the same text; if the old CMS differs,
     paste the edited text into the new admin.
   - **Media**, if anything was uploaded (for example the share image in site settings): copy the
     `media` rows or upload the files again. The files stay in S3 under `website-media/`.
   - Do not copy the old landing globals, pricing, FAQ or site settings: they carry claims the site
     may no longer make (English meta texts, "1,000+", testimonials, reminders, automatic NBS rate).
5. In Coolify set `DATABASE_URL` to the new database, for the runtime and for the build argument,
   and redeploy. On start the server finds every migration applied and changes nothing.
6. Keep the old database untouched for a few weeks as the rollback (switch the URL back and redeploy
   the previous image), then delete it.

Risks: anything edited in the old admin between the copy and the switch is lost (freeze edits for
the hour it takes); the new database is a second Neon compute while both exist; admin passwords are
new unless the `users` table is copied as well (Payload's password hashes do not depend on
`PAYLOAD_SECRET`, so a copied user can log in with the old password).

## Option B: baseline the existing database

1. Rehearse on a Neon branch of production first (copy-on-write, costs only compute while used).
2. Bring the existing schema to exactly what the initial migration creates. Push did not create it
   from migrations, so constraint, index and enum names may differ from what the migration
   generator expects. In practice this means writing SQL that drops the old global tables and
   creates the new ones, by hand.
3. Mark the initial migration as applied, and remove the push marker, or the server will stop at
   start-up (Payload asks "It looks like you've run Payload in dev mode... proceed?" on a terminal
   the container does not have):
   `delete from payload_migrations where batch = -1;`
   `insert into payload_migrations (name, batch, created_at, updated_at) values ('<timestamp>_initial', 1, now(), now());`
4. Deploy.

Risks: drift between the hand-made schema and the migrations stays invisible until a later
migration fails in production; it needs hand-written SQL run against the live database; a mistake
in step 3 stops the server at start-up. It keeps every row in place, which matters only if the old
database holds something Option A cannot copy.

## Environment changes with this branch

Set in Coolify before or with the first deployment of this branch:

- `REVALIDATE_SECRET` is now required for refresh-on-save (it no longer falls back to
  `PAYLOAD_SECRET`). Without it the server logs one warning at start and pages refresh every 12
  hours.
- `TRUST_PROXY_HOPS=2` (the default): Cloudflare, then the nginx edge, then Traefik; the contact
  form's rate limit reads the visitor's address that the nginx edge appended to `X-Forwarded-For`.
- `SMTP_FROM` (optional): sender address of the contact notification; defaults to `SMTP_USER`.
  Without `SMTP_HOST`, `SMTP_USER` and `SMTP_PASS` the form stores messages and sends nothing.
- `CONTACT_EMAIL`: where contact notifications go (defaults to the contact email in site settings).
