---
version: 2
slug: "src-app-frontend-page-tsx"
primary_target: "src/app/(frontend)/page.tsx"
related_targets: []
---

# Surface brief: pausalni-prihodi.com (landing and site shell)

Scope: the whole marketing site: landing `/`, pricing `/cene`, calculator `/kalkulator`, guides `/vodici` and `/vodici/[slug]`, legal pages (`/privacy`, `/terms`, `/cookies`, `/refund` keep their URLs), 404. Visitor mode: Persuade (guides and legal pages are Read surfaces in the same design).

Audience and job: a Serbian paušalac deciding whether this tool will keep them safely under the limits while they invoice. Action: open a free account at app.pausalni-prihodi.com/sign-up. Proof: the product itself (the working limits example, real invoice output from the app's templates). No user counts, no testimonials. Constraints: Serbian Latin, true claims only (see PRODUCT.md), WCAG AA, content readable without JavaScript, name and "pp." monogram kept.

## History

Version 1 of this brief was a direction called "Traka": the year as a strip of film, grainy orange on true black, white punched windows, condensed capitals, state shown as marks. The owner chose it from four written descriptions on 23 December 2026, saw the finished build the same day and rejected it: the idea came across, the result looked like a bad website. The lesson recorded with it: a direction chosen from a description is not an approved look; the owner sees a real first screen before the rest is built.

Version 2 (below) keeps the idea and replaces the look. Branch `redesign/calm`.

## Direction

THESIS: A calm, clear product page a freelancer would trust with their taxes. One thing is shown, not described: a year of invoices, month by month, and what it adds up to against the two legal limits. Everything else is quiet.

LOOK: One light theme. Ink (#15171a) on off-white paper (#f6f6f3), white surfaces, a slightly darker tint for bands. Two colours, one job each. Lemon green (#d2f04b) is the brand: the main action of a page (a green button with ink text), the highlighter stroke under the second half of the hook, the closing panel, the short bar under the current link in the head, the ticks. As text or a small mark on a light surface it is the dark green #4a6800. Orange (#f2541b) is the moving 365-day window and nothing else: its band on the chart, its meter and key on the tile, its figure in the limits section, the drafts that would fall into it. A problem (an invalid field, a limit near or passed, on either tile) has its own pair of tokens, a dark orange-red #b8400f on a pale ground, so a warning about the calendar year does not borrow the window's colour by name even though the hue is close. Focus is an ink ring. No black pages, no texture, no large orange fields; the one large green field is the closing panel. Sofia Sans at its regular width, in sentence case; the narrow width only for tiny chart and table labels. Corners: 10 px controls, 20 px panels, 6 px for paper sheets. Hairlines and space group things; cards only where they hold something real (the example, plans, the form). The owner asked for this second colour on 23 December 2026 after seeing the first calm build ("much better, but add an accent colour, a shade of lemon green or something blue, and motion"); he was shown the first screen in lemon green and in blue (#2b5cf0), and the build is in lemon green until he says otherwise. Blue is a change of the six --brand values in src/styles/base.css plus the closing panel's text colours.

STORY: The visitor reads what the app is, sees an example year with both limits, drags the 365 days and switches on a draft to see what the next invoice would do, then reads how invoices, the two limits, the KPO book, foreign clients, plans and SEF work, and opens a free account.

FIRST VIEWPORT: The head (mark, name, three links, sign-in, a small ink account button); it stays at the top of the screen and takes a translucent paper ground once the page moves under it. The hook in two lines on the left, the second line under a green highlighter stroke. On the right the supporting sentence, the primary action "Otvori besplatan nalog" as the green button and the quiet link to the calculator. Under them the example card: two tiles (what is left of 6.000.000 this year, in ink; what is left of 8.000.000 in the 365 days), each with a key and a meter, ink for the year and orange for the 365 days, then 24 months as stacked columns (domestic clients in ink, foreign companies in grey, drafts hatched orange) with the 365-day window as a soft orange band that is dragged, stepped with two buttons, or moved with the arrow keys.

MOTION: Three kinds, all in src/styles/motion.css, each with a reason. (1) The first screen is the one authored sequence: the hook settles, the highlighter is drawn, and the example fills in the way a year does, month by month, while the two "left" figures count down from the limit and the meters run up; then the 365-day window is laid over the months and its handle gives one nudge, because it is there to be dragged. Everything is in place about 2.5 s after the page starts loading; the nudge ends at 3.6 s. (2) Six pieces further down arrive as what they are when they come into view: the invoice is put on the table, the 24 months of the two limits are counted off, the KPO book gets its rows, the conversion is worked out left to right, the plans are dealt, the closing panel opens. Headings and paragraphs do not move; there is no blanket fade on every section. (3) Feedback: the window slides to its stop, the two figures count to their new value when the window or a draft changes, meters and columns ease, buttons lift and press, answers to the questions open instead of jumping. Rules: the default state of everything is visible (a piece is only held back once the script has marked it as still below the screen), so no JavaScript, reduced motion and print all show the whole page; reduced motion removes all of it; only transform, opacity, clip-path and one background-size are animated on arrival.

## Unresolved
- Real app screens need a demo account with invented data; none exist yet. The invoice sample is the app's own "Minimal" template rendered with invented data and labelled as an example (`src/assets/primer/faktura-minimal.webp`, provenance in its `.json` sidecar). The KPO rows and the conversion on the home page are invented examples written in the page (`src/components/landing/Sections.tsx`).
- The invoice sample follows the app's pull request 19 (`fix/invoice-pdf-wording`, commit 05771f6: no VAT rows, "NBS IPS QR"). The owner's decision on that commit is pending; if he reverts it, the sample must be re-rendered from the template that ships.
- Launch gate: the site may go live only after the app release that ships wave 1 (issued invoices count by issue date; a per-invoice flag for the 8.000.000 RSD limit). Sentences that depend on it: `src/content/landing.ts` sections `limiti` (the body's last sentence) and `inostrani` (last sentence); `src/content/faq.ts` "Kako aplikacija računa limite?"; `src/content/guides/limiti-za-pausalce.md` "Kako aplikacija Paušalni Prihodi pomaže"; and the calculator method note's omitted paragraph "Razlika u odnosu na aplikaciju". Details in `docs/DEPLOY.md`, "Launch gate".
- Guides' legal accuracy is reviewed by the owner before publishing.
- Dark mode is not built; the site is light only.
