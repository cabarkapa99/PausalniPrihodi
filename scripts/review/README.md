# Review tooling

Two scripts that produce the review evidence in `.impeccable/review/` (git-ignored): screenshots of
every page at desktop and phone sizes, and a set of interaction checks. Both drive the installed
Google Chrome headless through `playwright-core` (`channel: "chrome"`); no browser is downloaded.
They only read the site; they never write to a database or send email.

## Run

The site must be served on port 3120 through `scripts/dev-local.sh`, which points it at the local
database and empties the mail and storage settings. Never start Next directly: `.env*` point at a
remote database.

```sh
# Production build with the unpublished guides shown: all 20 captures and the interaction checks
rm -rf .next && SHOW_DRAFTS=1 KEEP_DB=1 scripts/dev-local.sh npm run build
SHOW_DRAFTS=1 KEEP_DB=1 scripts/dev-local.sh npm start   # in a second terminal; serves http://localhost:3120
node scripts/review/capture.mjs .impeccable/review all "production build (SHOW_DRAFTS=1)"
node scripts/review/checks.mjs .impeccable/review "production build (SHOW_DRAFTS=1)"
# stop the server (Ctrl-C in its terminal)

scripts/dev-local.sh --stop && rm -rf .next         # stop the local database, remove the build
```

Both scripts also work against the dev server (`SHOW_DRAFTS=1 KEEP_DB=1 scripts/dev-local.sh npm run
dev`), which is how the pages are looked at while they are built. To see `/vodici` with no guide
published (its "Uskoro" state), build without `SHOW_DRAFTS=1` and capture `vodici-uskoro-*`.

`capture.mjs` takes `all`, `production` (everything that does not need the unpublished guides),
`drafts` (the four guide captures) or a comma-separated list of names. Set `REVIEW_BASE` to use
another address. One browser runs at a time and is closed when the script ends.

## Captures

| Captures | Route | Size |
| --- | --- | --- |
| `desktop`, `desktop-fold`, `desktop-1280`, `mobile`, `mobile-fold`, `mobile-320` | `/` | 1440, 1280, 390, 320 |
| `kalkulator-desktop`, `kalkulator-mobile` (with "Učitaj primer" loaded) | `/kalkulator` | 1440, 390 |
| `cene-*` | `/cene` | 1440, 390 |
| `pravna-*` | `/refund` | 1440, 390 |
| `vodic-*` (needs the guides shown) | `/vodici/limiti-za-pausalce` | 1440, 390 |
| `vodici-*` (guides shown), `vodici-uskoro-*` (none published) | `/vodici` | 1440, 390 |
| `404-*` | `/nepostoji` | 1440, 390 |

`-fold`, `-1280`, `-320` and `404-*` are the first viewport only; the rest are full pages.

## What `report.json` contains

- `shots`: one entry per capture, with the build label, commit, route, size, HTTP status, every
  image's load state, horizontal overflow, CSP violations, the first heading and any console
  errors. Each page is scrolled to the bottom and back first, in instant jumps (the site sets
  `scroll-behavior: smooth`, and smooth steps never reach the bottom of a long page, so the
  footer's lazy logo was never requested), and every image must then be complete with a non-zero
  width; a missing image is named in the issue. A capture with an issue makes `capture.mjs` exit
  with 1.
- `interaction`: the checks `checks.mjs` performed, each with what was done, what was measured and
  pass or fail:
  - the 365-day window dragged by pointer settles on a stop, and every position during the drag
    is a stop; the readings and the live region follow
  - the step buttons and the arrow, Home and End keys move the window one stop at a time
  - a draft switched on changes the year's total and switched off restores it
  - the window and the drafts survive a reload, and "Vrati primer" restores the example
  - at 390 with touch, a horizontal drag moves the window and a vertical swipe scrolls the page
  - with reduced motion the window, meters and columns do not glide
  - with JavaScript off the home page is complete (tiles, 24 columns, drafts, invoice sample,
    plans, questions, contact form, closing) and the calculator computes on the server
  - the calculator keeps its rows after a reload; "Učitaj primer" and a step of the window set the
    reference day to a month end
  - no horizontal overflow at 320, 390, 1280, 1440 and 1600 on every page
  - focus is visible (an outline of at least 2 px) on every Tab stop of `/`, `/kalkulator` and
    `/cene`
  - every visible text element on `/`, `/cene`, `/kalkulator` and `/refund` has at least 4.5:1
    contrast against its background (3:1 for large text)
  - the invoice sample opens at full size

  Any failure, console error or CSP violation makes `checks.mjs` exit with 1.
