# Review tooling

Two scripts that produce the review evidence in `.impeccable/review/` (git-ignored): screenshots of
every page at desktop and phone sizes, and a set of interaction checks. Both drive the installed
Google Chrome headless through `playwright-core` (`channel: "chrome"`); no browser is downloaded.
They only read the site; they never write to a database or send email.

## Run

The site must be built and served on port 3120 through `scripts/dev-local.sh`, which points it at the
local database and empties the mail and storage settings. Never start Next directly: `.env*` point
at a remote database.

```sh
# 1. Production build: 16 captures and the interaction checks
rm -rf .next && KEEP_DB=1 scripts/dev-local.sh npm run build
KEEP_DB=1 scripts/dev-local.sh npm start            # in a second terminal; serves http://localhost:3120
node scripts/review/capture.mjs .impeccable/review production "production build"
node scripts/review/checks.mjs .impeccable/review "production build"
# stop the server (Ctrl-C in its terminal)

# 2. Drafts build (the guides are unpublished): the 4 guide captures
rm -rf .next && SHOW_DRAFTS=1 KEEP_DB=1 scripts/dev-local.sh npm run build
SHOW_DRAFTS=1 KEEP_DB=1 scripts/dev-local.sh npm start   # in a second terminal
node scripts/review/capture.mjs .impeccable/review drafts "drafts build (SHOW_DRAFTS=1)"
# stop the server

scripts/dev-local.sh --stop && rm -rf .next         # stop the local database, remove the build
```

Run both builds from the same commit. `capture.mjs` also takes a comma-separated list of names, and
`all`. Set `REVIEW_BASE` to use another address. One browser runs at a time and is closed when the
script ends.

## Which build each capture needs

| Captures | Build |
| --- | --- |
| `desktop`, `desktop-fold`, `desktop-1280`, `mobile`, `mobile-fold`, `mobile-320` | production |
| `kalkulator-desktop`, `kalkulator-mobile` (with "Učitaj primer" loaded) | production |
| `cene-*`, `pravna-*` (`/refund`), `404-*`, `vodici-uskoro-*` (`/vodici` with no guide published) | production |
| `vodic-*` (`/vodici/limiti-za-pausalce`), `vodici-*` (`/vodici` with the guides listed) | drafts (`SHOW_DRAFTS=1`) |

`-fold`, `-1280`, `-320` and `404-*` are the first viewport only; the rest are full pages.

## What `report.json` contains

- `shots`: one entry per capture, with the build label, commit, route, size, HTTP status, every
  image's load state (each page is scrolled to the bottom and back first, and every image must be
  complete with a non-zero width), horizontal overflow, CSP violations, the first heading and any
  console errors. A capture with an issue makes `capture.mjs` exit with 1.
- `orangeShare`: the share of orange pixels in the four first-viewport captures of the landing page
  (every second pixel; orange = R > 150, R - G > 60, R - B > 90, which takes in the grain).
- `interaction`: the checks `checks.mjs` performed, each with what was done, what was measured and
  pass or fail: the bracket's pointer throw and settle, the bracket position carried to an inner
  page, a draft dropped and returned by pointer and by keyboard, reduced motion, three touch
  gestures, the landing page and the calculator with JavaScript off, the calculator's stored rows,
  the PRIMER label in view at every width and strip position, the first viewport (plate, its note,
  film, one solid plate per screenful), the 11 px labels fitting their frames, focus keeping an
  element's shape, the two former contrast traps, and the invoice plate opening at full size. Any
  failure or console problem makes `checks.mjs` exit with 1.
