---
name: Paušalni Prihodi
description: A calm light page. Ink on off-white paper, white cards, lemon green for the brand and the main action, and orange kept for the 365-day window.
colors:
  paper: "#f6f6f3"
  surface: "#ffffff"
  tint: "#eeeee9"
  ink: "#15171a"
  ink-2: "#4a4f57"
  ink-3: "#646a73"
  line: "#e3e3dd"
  line-strong: "#cfcfc7"
  brand: "#d2f04b"
  brand-strong: "#c2e52f"
  brand-edge: "#b5d62a"
  brand-ink: "#4a6800"
  accent: "#f2541b"
  accent-soft: "#ffe8dc"
  accent-softer: "#fff4ee"
  danger: "#b8400f"
  danger-soft: "#fff4ee"
typography:
  display:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 1.2rem + 4.2vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.9rem, 1.2rem + 2.2vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.022em"
  title:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  figure-limit:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(3rem, 1rem + 6.2vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  figure-tile:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.9rem, 1.1rem + 2vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  figure-price:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  prose:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  secondary:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  note:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.35
  button:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1
  field-label:
    fontFamily: "Sofia Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 650
    lineHeight: 1.3
  label-narrow:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  sheet: "6px"
  control: "10px"
  panel: "20px"
  full: "999px"
spacing:
  gutter: "clamp(20px, 4vw, 40px)"
  wrap: "1200px"
  sec: "clamp(72px, 9vw, 128px)"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "50px"
  button-primary-hover:
    backgroundColor: "{colors.brand-strong}"
    textColor: "{colors.ink}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "50px"
  button-ink-hover:
    backgroundColor: "#2b2f36"
    textColor: "#ffffff"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "50px"
  button-small:
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
    height: "46px"
  chip:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.full}"
    padding: "0 10px"
    height: "24px"
  draft-toggle:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 14px 0 10px"
    height: "38px"
  draft-toggle-pressed:
    backgroundColor: "{colors.accent-softer}"
    textColor: "{colors.ink}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(24px, 3.4vw, 44px)"
  panel-tint:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(24px, 3.4vw, 44px)"
  example-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(18px, 2.4vw, 28px)"
  plan-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "28px"
  closing-panel:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.ink}"
    rounded: "28px"
    padding: "clamp(32px, 5.5vw, 72px)"
  sheet:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sheet}"
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    typography: "{typography.caption}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
---

# Design System: Paušalni Prihodi

## Overview

**Creative North Star: "The Calm Ledger"**

The marketing site of Paušalni Prihodi is one light theme: dark ink on off-white paper, white cards, a slightly darker tint for bands, and two colours with one job each: lemon green for the brand and the main action, orange for the 365-day window. It is meant to read as a clear product page that a freelancer would trust with their taxes. One thing is shown and not described: a year of invoices, month by month, and what it adds up to against the two legal limits. Everything around that example is quiet: sentence-case headings, hairlines, generous space, and cards only where they hold something real.

The site is light only. There is no dark mode: the stylesheets contain no `prefers-color-scheme` rule and no second set of tokens.

This record was written from the shipped code on branch `redesign/calm` at commit `557ac83` and brought up to date with commit `9c6d9c8`, which added the brand green and the movement (`src/styles/*.css`, `src/app/fonts.ts`, `src/components/`). It covers the landing page, pricing, the calculator, guides, legal pages and the 404. An earlier design called "Traka" (black pages, grainy orange, condensed capitals, a film strip) was rejected by the owner and its code was removed; nothing in this file comes from it.

**Key Characteristics:**
- One light theme: ink on paper, white surfaces, one tint.
- Two colours, one job each. Lemon green is the brand: the main action, the highlighter stroke, the closing panel, the mark under the current link, the ticks. Orange is the 365-day window and nothing else. Neither fills a section.
- One family, Sofia Sans, at regular width and in sentence case. The condensed width is for tiny chart and table labels only.
- Three corner radii by role: 10 px controls, 20 px panels, 6 px paper sheets; chips are fully round.
- Flat: 1 px hairlines group things; only two shadow tokens exist, for the example card and the invoice sheet.
- Three kinds of movement, each with a reason: the first screen fills in once, six pieces arrive when they come into view, and controls give feedback. Everything is visible by default, and reduced motion removes all of it.

## Colors

A neutral, slightly warm grey scale carries the whole page. Two colours sit on it, each with one job: lemon green is the brand, orange is the 365-day window.

### Primary
- **Brand Green** (`brand`): the brand, as a fill that always carries ink text (13.9:1). It is the main action of a page (the green button), the highlighter stroke under the second half of the hook, the ground of the closing panel, the 3 px mark under the current link in the head, and the text selection colour. Against paper it is only 1.2:1, so it is never text and never a mark that has to be read on its own.
- **Brand Strong** (`brand-strong`): the green button on hover (ink on it is 12.4:1).
- **Brand Edge** (`brand-edge`): the 1 px inset edge of the green button and of the mark under the current link. It is a finish, not a boundary: 1.5:1 on paper and 1.7:1 on white.
- **Brand Ink** (`brand-ink`): the brand as text or as a small mark on a light surface (5.9:1 on paper, 6.4:1 on white, 5.5:1 on tint). It is the tick of an included plan row, the tick in the "counts toward" lines of the conversion example, and the hover colour of a question in the accordion and of a guide title in the list.

The stylesheet also names the text colour on green `--on-brand`; it is ink (`#15171a`), not a separate colour.

### Secondary
- **Window Orange** (`accent`): the moving 365-day window. It is the band and its grip on the month chart, the key square beside "365 dana" and "Bilo kojih 365 dana", the meter of the 365-day tile, the 8.000.000 figure and its twelve cells in the limits section. A draft (an invoice not yet issued, switched on in the example) is drawn as an orange hatch and its switch turns orange when on, because a draft is a "what would this do to the window" question. Orange has no interface use: it is not a button, not the focus ring and not the mark of the current page.
- **Accent Soft** and **Accent Softer** (`accent-soft`, `accent-softer`): the fill of the window band (a vertical fade from the first to the second) and the pressed draft switch.
- **Danger** and **Danger Soft** (`danger`, `danger-soft`): a problem. Danger (`#b8400f`, 5.1:1 on paper, 5.6:1 on white) is the border of an invalid input, the message under the calculator's rows, the error line of the contact form, and the figure in a tile when its limit is exceeded. Danger Soft (`#fff4ee`) is the ground of the note inside a tile when its limit is near or exceeded. Both apply to either tile, so a warning about the calendar year does not use the window's tokens. The hue is close to the window's orange (a dark orange-red, and the same pale value as Accent Softer); what separates them is the name and the job, not a different colour family.

### Neutral
- **Paper** (`paper`): the page background, and the header row of small tables.
- **Surface** (`surface`): cards, panels, inputs, quiet buttons, the invoice sheet.
- **Tint** (`tint`): full-width bands (`.sec--tint`), the tinted panel, chips, meter tracks, the empty cells of the limits diagram, block quotes and inline code in reading pages, the account box beside a text.
- **Ink** (`ink`): text, including all text on green; the ink button; the focus ring; the calendar-year meter and key square; domestic-client columns; the tooltip.
- **Ink 2** (`ink-2`): secondary text: leads, body copy inside panels, head links at rest, footer text.
- **Ink 3** (`ink-3`): the quietest text: notes, hints, captions, meta lines, placeholders; the dashed ring of a planned plan row.
- **Line** (`line`): card borders and dividers inside cards.
- **Line Strong** (`line-strong`): borders of controls, and the rules of lists that sit directly on paper (questions, guides, facts, notes).

### Literals in the CSS that are not tokens
These are used once or twice and have no custom property. They are recorded so nobody mistakes them for new tokens: `#2b2f36` (ink button hover), `#a9aca4` (input border on hover, link underline in reading pages), `#a3a8b1` (foreign-company segment of a column), `#ffb391` (the light stripe of the draft hatch), `#d4d7dc` (soft text in the dark tooltip). On the green closing panel: `#3a3f33` (secondary text, 8.4:1 on green) and ink at 40% (`rgb(21 23 26 / 0.4)`, the rule under the "more" link). `rgb(74 104 0 / 0.55)` is Brand Ink at 55%, the hover shadow of the green button. `rgb(246 246 243 / 0.84)` is paper at 84%, the ground of the head once the page has moved. White text on ink is written as `#fff`.

### Named Rules
**The Two Colours Rule.** There are two colours and each has one job. Green is the brand; orange is the 365-day window. Neither stands in for the other, and no third hue is added for a new status, category or highlight.

**The Green Is The Brand Rule.** Brand Green is allowed in five places: the green button for the main action of a page, the highlighter stroke under the hook, the closing panel, the mark under the current link, and the text selection. As a tick or a hover colour on a light surface it is Brand Ink. Green always sits under ink text and is never a text colour itself. It is never data: no column, meter or key is green.

**The One Orange Rule.** Orange means the 365-day window: its band and grip, its meter and key, the 8.000.000 figure and its cells, and the drafts that would fall into it. In data, ink is the calendar year and orange is the 365 days. Orange is not a button, a focus ring, a link mark or an error; form errors use Danger.

**The Small Orange Rule.** Orange is a band outline, a meter, a key square, one figure. It is never the background of a section, a card or a page.

**The Green First, Ink Second Rule.** The main action of a page is the green button. The ink button is for a second action that still has to read as a button: the account button in the head, the submit button of a form, and the action on the green closing panel, where a green button would disappear.

## Typography

**Display and Body Font:** Sofia Sans (with Helvetica Neue, Arial, sans-serif), variable weight, loaded as `--font-text` and used as `--font-sans`.
**Label Font:** Sofia Sans Condensed (with Arial Narrow, Arial, sans-serif), loaded as `--font-label` and used as `--font-narrow`.

**Character:** One family for everything a person reads, at its regular width and in sentence case. Headings are heavy and slightly tightened; body text is 17 px with a 1.6 line height. Both widths are downloaded at build time by `next/font` and served from the site itself, with the `latin` and `latin-ext` subsets and `display: swap`.

### Hierarchy
- **Display** (800, `clamp(2.5rem, 1.2rem + 4.2vw, 4.25rem)`, 1.04, -0.022em): the page heading of the landing page, pricing, the calculator, the guides index and the 404. In the hero the second line sits on a green highlighter stroke.
- **Headline** (800, `clamp(1.9rem, 1.2rem + 2.2vw, 2.75rem)`, 1.08): section headings, and the title of a reading page.
- **Title** (750, 1.375rem, 1.2, -0.012em): headings inside panels and cards, second-level headings in reading pages (there at 1.25 line height), plan names on the pricing page. Panel titles on the home page scale up to `clamp(1.5rem, 1.1rem + 1.2vw, 1.875rem)`.
- **Figures** (800, tabular figures through `.num`): the two limits `clamp(3rem, 1rem + 6.2vw, 5.75rem)`; the figure in a limit tile `clamp(1.9rem, 1.1rem + 2vw, 2.5rem)`; a plan price 3rem; the conversion example `clamp(1.25rem, 1rem + 1.1vw, 1.625rem)` at 650.
- **Lead** (400, `clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)`, Ink 2, at most 62ch): the paragraph under a heading.
- **Body** (400, 1.0625rem, 1.6): running copy. Reading pages use the same size at 1.7 and a 68ch column.
- **Steps below body**, each with a job: 1.125rem (a question in the accordion, third-level headings in reading pages), 1rem (head links, tile names, row titles), 0.9375rem (secondary text, field labels, tables, small buttons, the footer), 0.875rem (notes, hints, meta lines), 0.8125rem (captions, chips, the tooltip, the example table), 0.75rem (chart labels).
- **Narrow label** (Sofia Sans Condensed, 500 to 600, 0.75rem or 0.8125rem, line height 1): the amount scale beside the chart, the value above a column, the month letters under the chart, and the header cells of the example KPO table.

Weights in use: 400 for text, 600 and 650 for labels and small emphasis, 700 for buttons, links and names, 750 for titles, 800 for headings and figures. 500 appears only in narrow labels and a few quiet tags.

### Named Rules
**The Sentence Case Rule.** Nothing is set in capitals. The stylesheets contain no `text-transform` and no positive letter spacing; headings and figures are tightened (-0.012em to -0.035em), everything else is untracked.

**The Narrow Is For Labels Rule.** Sofia Sans Condensed is allowed in four places, all at 0.8125rem or smaller: the chart's amount scale, column values, month labels, and the header of the example KPO table. It is never used for a heading, a button, a figure or a sentence.

**The Highlighter Rule.** Emphasis inside a heading is a highlighter stroke: a band of Brand Green 0.66em tall behind the lower part of the words, with corners of 0.14em, and the words stay ink. It is not a text colour, an italic or a size change. It is built once, on the second half of the hook, and a page carries at most one.

## Layout

The page is a single centred column: `width: min(100% - 2 * gutter, 1200px)`, with a gutter of `clamp(20px, 4vw, 40px)`.

Sections are spaced by one value, `--sec` = `clamp(72px, 9vw, 128px)`, as top and bottom padding. Two sections in a row on the same background drop the top padding of the second, so the distance between them is one `--sec`, not two. A tinted band (`.sec--tint`) runs the full width of the window and keeps both paddings. The footer starts one `--sec` below the last block.

Inside a section the layout is two columns of unequal width (for example 1.1 to 1, 1 to 0.86, 0.8 to 1.2, 1.15 to 0.85), with a column gap of `clamp(32px, 6vw, 88px)`. Sections whose right side is a list or a form (questions, the comparison table, contact) put the heading in a narrow left column (0.5 to 1). Cards that sit side by side are 16 px to 24 px apart. A lead sits 16 px to 20 px under its heading; a "more" link 28 px under the text it follows.

Each grid collapses to one column on its own, where its content stops fitting: between 760 px and 1080 px depending on the block (10 media breakpoints in all, from 420 px to 1080 px). The example card responds to its own width with container queries (620 px, 860 px, 1060 px), so it behaves the same on the home page and in the calculator. On phones the head drops to 64 px, hides the product name beside the mark and the small account button, and keeps the three links and the sign-in link in one row; there is no menu button.

Text measures: lead 62ch, notes and answers 66ch, reading pages 68ch with a side column of 240 px to 300 px for the contents and the account box.

## Elevation & Depth

The system is flat. Grouping is done with background (paper, surface, tint), with 1 px hairlines and with space. Cards have a 1 px Line border and no shadow, with two exceptions. The head, which stays on screen, is the one layer above the page.

### Shadow Vocabulary
- **Card** (`--shadow-card`: `0 1px 2px rgb(21 23 26 / 0.04), 0 16px 40px -16px rgb(21 23 26 / 0.14)`): the example card, and the Pro plan card.
- **Sheet** (`--shadow-sheet`: `0 1px 2px rgb(21 23 26 / 0.06), 0 24px 48px -20px rgb(21 23 26 / 0.22)`): the invoice sample, which is a sheet of paper lying on the band. It lifts 4 px on hover.

Three literal shadows sit outside the tokens, each tied to one element: the green button on hover (`0 10px 24px -12px rgb(74 104 0 / 0.55)`, gone again when pressed), the tooltip on the chart (`0 8px 24px -8px rgb(21 23 26 / 0.4)`), and the hairline under the head once the page has moved (`0 1px 0` in Line, a rule drawn as a shadow).

### The head's ground
The head always has a ground. At the top of a page it is solid paper, the page's own colour, so it cannot be seen. Once the page has moved under it, it turns to paper at 84% with a 14 px blur and 1.5 saturation of what is behind, and the hairline below. This is the only blur in the system. With `prefers-reduced-transparency: reduce` the ground stays solid paper without blur.

### Hairlines
- **Line**, 1 px: the border of every card and panel, and dividers inside a card (between the two tiles, above the legend, between form rows).
- **Line Strong**, 1 px: the border of inputs, quiet buttons, step buttons and the draft switch; the rules of lists on paper (questions, guides, facts, explanation notes); the base line of the chart; the underline of a "more" link.
- **Ink**, 1 px: used sparingly to pick one thing out: the border of the Pro plan card, the rule under the comparison table's header, the rule under the current year below the chart.
- **Dashed**: grid lines of the chart (Line) and the "today" marker (Ink 2).

### Named Rules
**The Flat Paper Rule.** A new surface gets a 1 px Line border and no shadow. The two shadow tokens are reserved for the example card (and the Pro plan) and the paper sheet.

**The Cards Hold Something Rule.** A card is used where it holds a real object: the example, a plan, a form, a table or a sample. Copy and lists sit directly on paper between hairlines.

## Shapes

Corners follow the role of the element, not its size.

- **Controls, 10 px** (`--r-control`): buttons, inputs, the chart's step buttons, the skip link, block quotes and table frames in reading pages. Small items inside a card use the same value: the note inside a tile, the tooltip, the top corners of the window band.
- **Panels, 20 px** (`--r-panel`): the example card, plan cards, panels, the form cards, the "in preparation" box, the account box beside a text.
- **Paper sheets, 6 px** (`--r-sheet`): the invoice sample only.
- **Full** (999 px or 50%): chips, the "planned" tag in a plan row, the draft switch and its round box, meters, the grip on the window, the round arrow of a guide row.

Three literal values sit outside the tokens. A box nested inside a 20 px panel uses 14 px (the frame around the two tiles, the account box inside the calculator's result card). The closing panel uses 28 px. The brand mark uses 9 px. Tiny data shapes use 2 px to 4 px (key squares, column tops, diagram cells, inline code, the mark under the current link, the focus ring).

Icons are five inline SVG marks drawn with a 2 px round stroke in the current colour: arrow, chevron, tick, dash, and a dashed ring that means planned.

## Components

### Buttons
- **Shape:** 10 px corners, 50 px tall, 22 px side padding, 700 weight at 1.0625rem, an optional 16 px arrow after the label. The small size is 40 px tall with 16 px padding and 0.9375rem text.
- **Primary:** Brand Green background, ink text (13.9:1), a 1 px inset Brand Edge. On hover it turns Brand Strong, rises 1 px and gets a short green shadow. This is the main action of a page: "Otvori besplatan nalog" in the hero, on the free plan, in the calculator's result, beside a guide and on the 404.
- **Ink:** ink background, white text; hover lightens the background to `#2b2f36`. A second action that still has to read as a button: the small account button in the head, the submit buttons of the calculator and the contact form, and the action on the green closing panel.
- **Quiet:** white background, 1 px Line Strong border, ink text; the border turns ink on hover. Secondary actions and the calculator's helper buttons.
- **States:** the arrow moves 3 px right on hover; the button moves 1 px down when pressed; disabled is 60% opacity. Colour, border and movement take 0.18 s, the shadow 0.25 s.

### Links
- **"More" link:** 700 weight, no underline, a 1 px Line Strong bottom border 2 px under the text and a 14 px arrow. On hover the border turns ink and the arrow moves 3 px. On the closing panel the border is ink at 60% (4.4:1 on the green) and turns ink.
- **Links in running text:** underlined, 1 px thick, 0.2em under the baseline, in the text colour. In reading pages the underline is grey and turns ink on hover.
- **Footer and side navigation links:** no underline at rest; ink and underlined on hover.

### Inputs
- **Style:** white, 1 px Line Strong border, 10 px corners, at least 46 px tall, 10 px by 12 px padding. Placeholders in Ink 3. A text area starts at 132 px. A select has its own 12 px chevron and no native arrow.
- **Hover:** the border darkens to `#a9aca4`.
- **Focus:** 2 px ink outline at 1 px offset and an ink border. Date inputs get the same ring through `:focus-within`.
- **Invalid:** a Danger border, with the message under the row in Danger at 0.875rem and 600 weight.
- **Labels:** above the field, 0.9375rem at 650; hints below in Ink 3 at 0.875rem. Checkboxes are 18 px and use ink as their accent colour.

### Chips
- **Style:** 24 px tall, fully round, tint background, Ink 2 text at 0.8125rem and 650. Not interactive.
- **Use:** a chip states a fact about what follows: "Primer" on the example card, "Nacrt" on an unpublished guide. It is not a label above a heading.

### Head
- 72 px tall (64 px on phones; the height is the token `--head-h`), and it stays at the top of the screen (sticky). Its ground is solid paper; once the page has moved under it, the ground turns to translucent paper with a blur and a hairline below (see Elevation), in 0.25 s. Anchors stop 16 px below it. The brand is a 36 px white square with a 1 px border and the monogram, followed by the name at 800. Three links at 1rem and 600 in Ink 2 that turn ink on hover; the current page is ink with a 3 px Brand Green mark under it. On the right, the sign-in link and a small ink button.
- A skip link ("Preskoči na sadržaj") is the first element and appears on focus.

### Foot
- One `--sec` below the content, a 1 px Line rule on top, 48 px and 40 px padding, 0.9375rem in Ink 2. Four columns (brand, site links, legal links, notes) that become two below 900 px. Column heads are ink at 700. The notes (operator, payments, copyright) are Ink 3 at 0.875rem.

### Example card: tiles and month chart
The signature component, used on the home page and above the calculator.

- **Card:** white, 20 px corners, 1 px border, the card shadow, padding `clamp(18px, 2.4vw, 28px)`. On the home page its head holds the "Primer" chip, a title in Ink 2 and a hint in Ink 3; once the visitor changes anything the hint is replaced by a text button that restores the example.
- **Tiles:** two limits side by side in one frame (1 px border, 14 px corners, a hairline between them; stacked when the card is under 620 px). Each tile has a 10 px key square and its name (ink for the calendar year, orange for the 365 days), the limit on the right in Ink 3, the amount left as the tile figure in ink with its unit beside it (it counts to its new value when the window or a draft changes), an 8 px round meter on a tint track (ink or orange), and a line with the amount used, the percentage and the period. Near a limit or over it, a note on Danger Soft appears inside the tile; over the limit the figure turns Danger and shows the overrun.
- **Month chart:** 24 months as columns on a plot `clamp(170px, 20vw, 216px)` tall with two dashed grid lines and an amount scale in narrow labels. A column is at most 30 px wide with 4 px top corners and stacks three kinds of invoice with a 1.5 px gap: domestic clients in ink, foreign companies in grey (`#a3a8b1`), drafts as an orange hatch. From 1060 px of card width each column carries its total above it.
- **The 365-day window:** a band over the columns, filled with a fade from Accent Soft to Accent Softer and outlined in 1.5 px orange on the top and both sides, with a small orange grip pill at the top. It can be dragged, moved one stop at a time with two 34 px step buttons above the chart, or moved with the keyboard. It only rests on fixed stops.
- **Around the plot:** a dashed "danas" marker, month letters in narrow labels (future months in Line Strong), the two years under them with an ink rule under the current one, and a dark tooltip with a month's breakdown on pointer hover.
- **Under the chart:** a legend with 10 px swatches and, on the home page, the draft switches: 38 px round pills with a round tick box, which turn Accent Softer with an orange border and an orange ticked box when on.

### Limits diagram
In the limits section each of the two limits is a large figure (ink for 6.000.000, orange for 8.000.000) above a row of 24 small cells. The calendar year fills the last twelve in ink and stands still; the 365 days fill twelve in orange and slide by five cells and back over 7 seconds. When the section comes into view the cells are counted off from left to right.

### Plan cards
- White, 20 px corners, 1 px Line border, 28 px padding. The Pro card has an ink border and the card shadow; that is the only difference between the two.
- Content in order: name (1.0625rem, 700), price (3rem, 800) with its period in Ink 2 and alternatives in Ink 3, one sentence, a hairline, a list of rows each led by a 16 px mark, and a full-width button at the bottom: the green button on the free plan, a quiet button on Pro.
- Rows have three states. Included: a Brand Ink tick and ink text. Not included: a dash, and the whole row in Ink 3. Planned and not in the app yet: a dashed ring in Ink 3, then a small tag "U pripremi" (20 px tall, fully round, a 1 px dashed Line Strong outline, Ink 2 at 0.75rem and 650) before the text, which stays ink. A planned row never gets a tick.
- On the pricing page the cards are larger (padding up to 40 px, the name in the Title style, the button under the price) and share their rows through a subgrid so prices and buttons line up.

### Panels
- **Panel:** white, 1 px Line border, 20 px corners, padding `clamp(24px, 3.4vw, 44px)`. Holds a title, text, an optional "more" link and a figure at the bottom (the example KPO table, the conversion example), each captioned as an example.
- **Tinted panel:** the same without a border, on tint. Used beside a white panel to tell the two apart.
- **"In preparation" box:** a white panel with a list whose items are led by an 11 px dashed circle, meaning not available yet.

### FAQ accordion
- Native `details` elements between 1 px Line Strong rules. The question is 1.125rem at 700 with 20 px of padding above and below and a 14 px chevron on the right that turns when open. The question turns Brand Ink on hover. The answer is Ink 2, at most 66ch, and opens and closes instead of jumping (see Motion).

### Closing panel
- The one large green field: a Brand Green panel inside the page column with 28 px corners and padding `clamp(32px, 5.5vw, 72px)`. Ink heading (13.9:1), secondary text in `#3a3f33` (8.4:1), the ink button and a "more" link. It is a panel, never a full-width band. When it comes into view it opens from its middle.

### Reading pages
- Guides and legal pages. The title is in the Headline style, at most 24ch, with a lead and a meta line (date, draft chip) above a hairline.
- Below it, the text at 68ch on the left and a side column on the right: the contents or the related pages as a list behind a 1 px left rule, and a tint box with a small primary button. Under 1000 px the side column comes in reading order: contents first, the action after the text.
- Text: 1.0625rem at 1.7. Second-level headings 1.375rem at 750, third 1.125rem, fourth 1rem. Lists with Ink 3 markers. Block quotes are tint boxes with 10 px corners. Tables sit in a white frame with a 1 px Line Strong border, a paper header row and hairlines between cells; they scroll sideways when too wide. Sources are a numbered list above a hairline.

### Calculator form
- Under the page heading, the example card without its head shows the visitor's own figures. Below it, two white cards: the form (wider) and the result, which stays in view while the form scrolls (sticky 20 px under the head) and moves under the form below 1080 px.
- The form has two global fields, then one row per invoice separated by hairlines. A row has a title (1rem, 750) and four fields in a line (date, amount, currency, rate), then the client select, a checkbox and a text button to remove the row. On phones the fields go two to a line.
- Buttons under the rows: three small quiet buttons on the left, the small ink submit on the right.
- The result card lists blocks separated by hairlines (title 1rem at 750, text 0.9375rem in Ink 2) and ends with a tint box (14 px corners) holding the primary action.

### Motion
Movement lives in `src/styles/motion.css`; feedback stays with each control. There are three kinds, each with a reason.

- **Two easings.** `--ease`, `cubic-bezier(0.2, 0.8, 0.2, 1)`, for feedback and for every fade. `--ease-out`, `cubic-bezier(0.16, 1, 0.3, 1)`, for arrivals: fast at the start, a long settle.
- **1. The first screen** (the home page's hero only, once per load). The two lines of the hook, the lead and the actions settle one after another: a fade and an 18 px rise over 0.8 s, 70 ms apart. The example card follows at 260 ms (32 px, from 98.5% size, 0.9 s). The highlighter is drawn from left to right in 0.75 s from 480 ms. From 620 ms the months grow from the base line one after another (0.7 s each, 34 ms apart), their totals fade in behind them, the two meters run up in 1.5 s, and the two "left" figures count down from the limit to their value over the same 1.5 s. At 1.5 s the 365-day window is laid over the months from left to right (0.9 s), then the "danas" marker and the grip fade in, and the grip gives one nudge of 7 px to each side (1.1 s) because it is there to be dragged. Everything is in place after about 2.5 s; the nudge ends at 3.6 s. The figures only count if the page came alive in its first half second; later than that they stay put.
- **2. Six pieces arrive when they come into view**, each as what it is, and each once. The invoice is put on the table (from 56 px lower and turned 2.4 degrees; 1 s). The 24 cells of each limit are counted off, 28 ms apart, the 365 days a quarter second after the year. The example KPO table gets its rows, 160 ms apart. The conversion is worked out from left to right, 120 ms apart, and what it counts toward comes last. The two plan cards are dealt, 110 ms apart (a 32 px rise, 0.8 s). The closing panel opens from its middle (0.9 s) and its content rises 14 px a quarter second later. In all six, opacity runs on `--ease` in 0.3 s to 0.5 s and movement on `--ease-out` in 0.5 s to 1 s. Headings, paragraphs and whole sections do not move.
- **3. Feedback.** Colour and border changes take 0.15 s to 0.18 s; a button press moves 1 px in 0.18 s (step buttons and draft switches in 0.12 s); arrows move 3 px; the green button rises 1 px and its shadow comes in over 0.25 s; the invoice sheet lifts 4 px in 0.3 s; the accordion chevron turns in 0.2 s; the head takes its ground in 0.25 s. Data eases to its new value: the window slides to its stop in 0.28 s (0.12 s while it is being dragged), columns change height in 0.35 s, meters in 0.45 s, and the two figures count to their new value in 0.42 s. An answer opens and closes in 0.34 s (height on `--ease-out`, opacity in 0.25 s) in browsers that can animate to an automatic height (`interpolate-size`); elsewhere it jumps, as before.
- **The one looping animation** is the limits diagram (7 s, back and forth). It is declared only inside `prefers-reduced-motion: no-preference`.
- **Visible by default.** No start state is unconditional. The first-screen sequence is declared only inside `prefers-reduced-motion: no-preference` and needs no script. A piece that arrives is marked in the markup (`data-seen`) and is simply visible; the script (`SiteMotion`) holds it back only if it is still below the screen when the page comes alive (its top lower than 92% of the window's height), lets it in once its top is 14% of the window's height into view, and shows whatever is still waiting when it stops watching. So without JavaScript the whole page is there.
- **What is animated.** On load and on arrival only `transform`, `opacity`, `clip-path` and one `background-size` (the highlighter).
- **Reduced motion** removes all of it: the first-screen sequence and the answers' opening are not declared, the script holds nothing back, the figures are set without counting, every remaining animation and transition is cut to 0.01 ms, and smooth scrolling is turned off.
- **Print:** a piece that is still waiting is forced visible (opacity, transform and clip-path reset).

### Accessibility as built
- **Focus:** every focusable element shows a 2 px ink outline at 3 px offset (16.6:1 on paper, 13.9:1 on the green panel). Inputs use a 1 px offset and an ink border; the window on the chart a 2 px offset.
- **Green:** nothing but ink is set on Brand Green: 13.9:1, 12.4:1 on the hovered button, and 8.4:1 for the closing panel's secondary text. Green as text or as a tick is Brand Ink (5.9:1 on paper, 6.4:1 on white, 5.5:1 on tint). The fill itself is 1.2:1 against paper and 1.3:1 against white, and its edge 1.5:1 and 1.7:1, so the shape of the green button, the mark under the current link and the highlighter stroke do not reach 3:1 against the page. They do not have to carry meaning alone: the button is read by its ink label, and the current link is also ink where the others are Ink 2 and is marked `aria-current`. The rule under the "more" link on the green panel is 2.5:1; the link is read by its 700 weight ink text and arrow.
- **Contrast of the greys:** Ink 3 is 5.0:1 on paper, 5.4:1 on white and 4.7:1 on tint. Ink 2 is 7.6:1 on paper and 7.1:1 on tint. Ink is 16.6:1 on paper.
- **Orange as text:** plain orange is used for text in one place, the 8.000.000 figure, which is at least 48 px and 800 weight and sits on paper (3.2:1, large text; orange is 3.5:1 on white and 2.98:1 on tint, just under the 3:1 that large text needs, so the figure must not move onto a tinted band). There is no smaller orange text.
- **Meaning never rests on colour alone:** each tile names its limit in text; each column has a hidden sentence with its month, count and total; drafts are hatched as well as orange; rows that are not included have a dash and grey text; a planned row has a dashed ring and the words "U pripremi".
- **The window is a slider:** `role="slider"` with its period as the value text. Arrow keys move one stop, Page Up and Page Down three, Home and End go to the ends; the two step buttons do the same by pointer. The new readings are announced through a polite live region once the window has settled.
- **Targets:** buttons 50 px (small 40 px), inputs 46 px, the draft switch 38 px, the chart's step buttons 34 px, the remove button 44 px.
- **Without JavaScript:** all content, the example card with its figures, and the plans are in the HTML, and nothing waits to be revealed. The first-screen sequence still plays, except that the two figures do not count. The accordion is native and works. The calculator form is a GET form that the server answers; the buttons that need scripting are hidden and a sentence explains what the submit button does. The contact form needs scripting and shows the e-mail address in its place. On the example card the window, the step buttons and the draft switches are drawn but do not respond. The head still stays on screen on its solid paper ground; only the blur and the hairline need the script.

## Do's and Don'ts

### Do:
- **Do** keep the page light: ink on paper, white cards with a 1 px Line border, tint for bands.
- **Do** keep each colour to its one job: green is the brand, orange is the 365-day window.
- **Do** use the green button for the main action of a page, and the ink button for a second action that still has to read as a button (the head, a form's submit, the green panel).
- **Do** set ink on green, and use Brand Ink where green has to be text or a tick on a light surface.
- **Do** pair ink with the calendar year and orange with the 365 days wherever the two limits appear together.
- **Do** set everything in Sofia Sans at regular width and in sentence case; make a heading heavier or larger, not wider or louder.
- **Do** pick a corner by role: 10 px for a control, 20 px for a panel, 6 px for a sheet of paper, fully round for a chip; 14 px for a box nested in a panel.
- **Do** group with hairlines and space, and use a card only where it holds something real.
- **Do** space sections with `--sec` and keep the page inside the 1200 px column.
- **Do** request tabular figures (`.num`) for every amount and date, and write amounts with full stops between thousands (1.456.160).
- **Do** label invented figures as examples (the "Primer" chip, the captions under samples).
- **Do** give movement a reason, keep every start state conditional so the page is whole by default, and check each new one with reduced motion on, without JavaScript and in print.

### Don't:
- **Don't** build a black or dark page, band or panel. Nothing larger than a button or the tooltip is dark.
- **Don't** add texture: no grain, noise, paper effects or patterned backgrounds. The draft hatch is a data mark, not decoration.
- **Don't** use orange as a large field: no orange section, card, banner or hero background. The one large green field is the closing panel; don't add a second.
- **Don't** set type in capitals or in a condensed display face. Sofia Sans Condensed stays at 0.8125rem and below, in chart and table labels.
- **Don't** put a small decorative label (an eyebrow or kicker) above a heading. A chip is only for a fact such as "Primer" or "Nacrt".
- **Don't** add a dark mode by inverting tokens; the site is light only until one is designed.
- **Don't** add a third hue, and don't lend either colour to a new meaning: no orange for "new", "recommended", "sale", a button, focus or an error; no green for data.
- **Don't** add shadows to ordinary cards, and don't add glass or glows. The only blur is the ground of the head.
- **Don't** fade or slide in headings, paragraphs or whole sections, and don't hide anything until a script reveals it. Only a piece that is an object (a sheet, a table, a row of cells, cards, the panel) arrives, and it arrives once.
- **Don't** put orange text smaller than a large figure on a light background. Don't set text in Brand Green at all.
