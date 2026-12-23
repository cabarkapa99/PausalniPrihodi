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

LOOK: One light theme. Ink (#15171a) on off-white paper (#f6f6f3), white surfaces, a slightly darker tint for bands. Orange (#f2541b) is an accent with one meaning, the moving 365-day window: its band on the chart, its meter and key on the tile, its figure in the limits section. It also marks focus and the one button on the dark closing panel. No black pages, no texture, no large orange fields. Sofia Sans at its regular width, in sentence case; the narrow width only for tiny chart and table labels. Corners: 10 px controls, 20 px panels, 6 px for paper sheets. Hairlines and space group things; cards only where they hold something real (the example, plans, the form).

STORY: The visitor reads what the app is, sees an example year with both limits, drags the 365 days and switches on a draft to see what the next invoice would do, then reads how invoices, the two limits, the KPO book, foreign clients, plans and SEF work, and opens a free account.

FIRST VIEWPORT: The head (mark, name, three links, sign-in, a small account button). The hook in two lines on the left, the second line in grey. On the right the supporting sentence, the primary action "Otvori besplatan nalog" as a dark button and the quiet link to the calculator. Under them the example card: two tiles (what is left of 6.000.000 this year, in ink; what is left of 8.000.000 in the 365 days), each with a key and a meter, ink for the year and orange for the 365 days, then 24 months as stacked columns (domestic clients in ink, foreign companies in grey, drafts hatched orange) with the 365-day window as a soft orange band that is dragged, stepped with two buttons, or moved with the arrow keys.

MOTION: Feedback only. The window slides to its stop, meters and columns ease to their new values, buttons press. The small diagram in the limits section shows the 365 days moving while the year stands still. Reduced motion turns all of it off.

## Unresolved
- Real app screens need a demo account with invented data; none exist yet. The invoice sample is the app's own "Minimal" template rendered with invented data and labelled as an example (`src/assets/primer/faktura-minimal.webp`, provenance in its `.json` sidecar). The KPO rows and the conversion on the home page are invented examples written in the page (`src/components/landing/Sections.tsx`).
- The invoice sample follows the app's pull request 19 (`fix/invoice-pdf-wording`, commit 05771f6: no VAT rows, "NBS IPS QR"). The owner's decision on that commit is pending; if he reverts it, the sample must be re-rendered from the template that ships.
- Launch gate: the site may go live only after the app release that ships wave 1 (issued invoices count by issue date; a per-invoice flag for the 8.000.000 RSD limit). Sentences that depend on it: `src/content/landing.ts` sections `limiti` (the body's last sentence) and `inostrani` (last sentence); `src/content/faq.ts` "Kako aplikacija računa limite?"; `src/content/guides/limiti-za-pausalce.md` "Kako aplikacija Paušalni Prihodi pomaže"; and the calculator method note's omitted paragraph "Razlika u odnosu na aplikaciju". Details in `docs/DEPLOY.md`, "Launch gate".
- Guides' legal accuracy is reviewed by the owner before publishing.
- Dark mode is not built; the site is light only.
