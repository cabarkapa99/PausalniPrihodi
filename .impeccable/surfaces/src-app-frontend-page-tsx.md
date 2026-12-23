---
version: 1
slug: "src-app-frontend-page-tsx"
primary_target: "src/app/(frontend)/page.tsx"
related_targets: []
---

# Surface brief: pausalni-prihodi.com (landing and site shell)

Scope: the whole marketing site: landing `/`, pricing `/cene`, calculator `/kalkulator`, guides `/vodici` and `/vodici/[slug]`, legal pages (`/privacy`, `/terms`, `/cookies`, `/refund` keep their URLs), 404. Visitor mode: Persuade (guides and legal pages are Read surfaces inside the same world).

Audience and job: a Serbian paušalac deciding whether this tool will keep them safely under the limits while they invoice. Action: open a free account at app.pausalni-prihodi.com/sign-up. Proof: the product itself (the working limit strip, real invoice output from the app's templates, real app screens from a demo account). No user counts, no testimonials. Constraints: Serbian Latin, true claims only (see PRODUCT.md), WCAG AA, content readable without JavaScript, name and "pp." monogram kept.

Chosen by the owner on 23 December 2026 from four described directions (code-led build: no image generation was available, so there is no approved comp).

## Direction contract

THESIS: The year is one strip of film. Every page carries the same perforated rail at the same height; months are frames, invoices are marks on frames, and the 365-day limit is a bracket the visitor drags along the strip. The site refuses the category page: no centred headline over a screenshot, no card grid, no icon tiles, no badge above every heading.

OWN-WORLD: One ink. Tape-flag orange with coarse film grain, true black, and white only as punched windows (rounded like film perforations) that hold running copy, the invoice sample and app screens. Orange owns about a third of every screen as flat fields, never as glow or gradient. One condensed grotesque; rank comes from how many frame cells a window spans, and type is fitted to its window. State is a mark, never a hue: grease cross (paid), tape band (issued), punched corner (not available, e.g. future months), folded flag (today, or where you stopped), hung on a pin below the rail (draft, set aside).

STORY: The visitor sees their own year, understands that there are two limits and that the second one moves with the calendar, sees what an invoice does to both, and believes the app does this bookkeeping for them. Then they open a free account.

FIRST VIEWPORT: Black ground. Top-left, the monogram in a small white window and four rail-style links. Across the full width at a fixed height, the rail: 24 month frames (last year and this year), example invoices marked on them, today flagged. A bracket twelve frames wide sits on the rail and can be dragged; above the rail, set large in fitted condensed numerals, the two readings: used and left of 6.000.000 (calendar year) and of 8.000.000 (the bracket). Left of the readings, one line: the hook, in caps, in a window spanning twelve cells. Below the rail hang two or three draft invoices on pins; pinning one onto the rail moves both readings. An orange field on the right third carries the primary action "Otvori besplatan nalog" in black on orange, and a quiet second action to the full calculator. Every amount on the strip is editable.

FORM: Catalog form "cutting bench select rail", fused with the product; a dealt challenger chosen by the owner over the assigned grounded direction (position 5 of 7, Yugoslav modernist public graphics) and over the grounded top candidate (the payment slip). Seed key 53e78465. Signature interaction: scrubbing the 365-day bracket with inertia, settling on frame pitch, readings updating live; keyboard and reduced-motion equivalents step frame by frame. Motion grammar: scrub and settle on the rail; hung items swing once and damp; nothing fades in on scroll. Narrow screens show fewer frames at the same size and scrub horizontally.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Raises carried from the declined hand
- From the starship elbow panel: the frame is the layout. The rail and the orange fields are the grid; there are no card shells.
- From the shader portal: one oversized reading per screen against small labels. The limit numerals are the only large thing in a viewport.
- From the raku vessel: asymmetry as law. No centred symmetric sections.

## Deviations accepted by the coordinator
- Individual invoice amounts are not printed beside the marks: a frame is about 60 px wide, so each frame prints its total; an invoice's own amount appears in the frame when its mark is hovered or focused, in the inline editor and in the mark's accessible name.
- The mark for invoices to foreign companies is labelled "STRANA FIRMA", not "EUR": the 8.000.000 RSD rule depends on the client, not on the currency.
- Orange is about a fifth of the landing's first viewport on desktop, not a third.

## Unresolved
- Real app screens need a demo account with invented data; none exist yet. The invoice sample is the app's own "Minimal" template rendered with invented data and labelled "primer" (`src/assets/primer/faktura-minimal.webp`, provenance in its `.json` sidecar).
- The invoice sample follows the app's pull request 19 (`fix/invoice-pdf-wording`, commit 05771f6: no VAT rows, "NBS IPS QR"). The owner's decision on that commit is pending; if he reverts it, the sample must be re-rendered from the template that ships.
- Launch gate: the site may go live only after the app release that ships wave 1 (issued invoices count by issue date; a per-invoice flag for the 8.000.000 RSD limit). Sentences that depend on it: `src/content/landing.ts` sections `limiti` (last sentence) and `inostrani` (last sentence); `src/content/faq.ts` "Kako aplikacija računa limite?"; `src/content/rail.ts` `example.captionApp`; `src/content/guides/limiti-za-pausalce.md` "Kako aplikacija Paušalni Prihodi pomaže"; and the calculator method note's omitted paragraph "Razlika u odnosu na aplikaciju". Details in `docs/DEPLOY.md`, "Launch gate".
- Guides' legal accuracy is reviewed by the owner before publishing.
