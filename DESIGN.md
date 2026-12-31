---
name: Paušalni Prihodi
description: A calm light page that ends on one ink footer. Ink on off-white paper, white cards, lemon green for the brand and the main action, and orange kept for the 365-day window.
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
    fontSize: "clamp(2.5rem, 1.6rem + 3vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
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
  head-bar:
    backgroundColor: "rgb(255 255 255 / 0.74)"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.full}"
    padding: "5px"
  head-link:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "42px"
  head-link-current:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  head-account:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "42px"
  foot:
    backgroundColor: "{colors.ink}"
    textColor: "rgb(246 246 243 / 0.72)"
    padding: "clamp(48px, 6vw, 80px) 0 28px"
  caption-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(22px, 2.4vw, 30px)"
    width: "min(27rem, 100%)"
  tag-days:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "3px 9px"
  tag-sum:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "5px 10px"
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

The marketing site of Paušalni Prihodi is one light theme: dark ink on off-white paper, white cards, a slightly darker tint for bands, and two colours with one job each: lemon green for the brand and the main action, orange for the 365-day window. It is meant to read as a clear product page that a freelancer would trust with their taxes. One thing is shown and not described: a year of invoices, month by month, and what it adds up to against the two legal limits. The home page opens on that year as a model standing on the page (twenty-four months as blocks, the 365 days as an orange glass case, a post with a ceiling for each limit), and the same year can be tried by hand in the example card below it. Everything around the example is quiet: sentence-case headings, hairlines, generous space, and cards only where they hold something real.

The site is light only, and it ends on one dark ground: the foot is ink with paper text. There is no dark mode: the stylesheets contain no `prefers-color-scheme` rule and no second set of tokens.

This record was written from the shipped code on branch `redesign/calm` at commit `557ac83` brought up to date with commit `9c6d9c8` (the brand green and the movement), and again with commit `abe74c4` on branch `redesign/scene`, which added the floating head, the ink foot and the model of the year, and with commit `7058d99`, in which the model takes its colours from the page's tokens (`src/styles/*.css`, `src/app/fonts.ts`, `src/components/`). It covers the landing page, pricing, the calculator, guides, legal pages and the 404. An earlier design called "Traka" (black pages, grainy orange, condensed capitals, a film strip) was rejected by the owner and its code was removed; nothing in this file comes from it.

**Key Characteristics:**
- One light theme: ink on paper, white surfaces, one tint. The foot is the one dark ground.
- Two colours, one job each. Lemon green is the brand: the main action, the highlighter stroke, the closing panel, the ticks. Orange is the 365-day window and nothing else. Neither fills a section.
- One family, Sofia Sans, at regular width and in sentence case. The condensed width is for tiny chart and table labels only.
- Three corner radii by role: 10 px controls, 20 px panels, 6 px paper sheets; chips, the head's bar and its capsules are fully round.
- Flat: 1 px hairlines group things; only two shadow tokens exist, for a card that lies on something (the example card, a caption over the model) and for the invoice sheet. The head's bar floats and is the only blurred surface.
- One picture with depth: the model of the example year behind the opening of the home page, drawn in the page's own colours and standing on the page's own paper. It has three states: moving, standing still, and absent.
- Movement always has a reason: the first screen settles while the model arrives, the model then follows the page and adds the two limits up, the example fills in when it comes into view, pieces and the words beside them arrive once, and controls give feedback. Everything is visible by default, and reduced motion removes all of it.

## Colors

A neutral, slightly warm grey scale carries the whole page. Two colours sit on it, each with one job: lemon green is the brand, orange is the 365-day window.

### Primary
- **Brand Green** (`brand`): the brand, as a fill that always carries ink text (13.9:1). It is the main action of a page (the green button), the highlighter stroke under the second half of the hook, the ground of the closing panel, and the text selection colour. Against paper it is only 1.2:1, so on a light surface it is never text and never a mark that has to be read on its own. On the ink foot, where it is 13.9:1, it is the colour a link takes on hover and the colour of the focus ring.
- **Brand Strong** (`brand-strong`): the green button on hover (ink on it is 12.4:1).
- **Brand Edge** (`brand-edge`): the 1 px inset edge of the green button. It is a finish, not a boundary: 1.5:1 on paper and 1.7:1 on white.
- **Brand Ink** (`brand-ink`): the brand as text or as a small mark on a light surface (5.9:1 on paper, 6.4:1 on white, 5.5:1 on tint). It is the tick of an included plan row, the tick in the "counts toward" lines of the conversion example, and the hover colour of a question in the accordion and of a guide title in the list.

The stylesheet also names the text colour on green `--on-brand`; it is ink (`#15171a`), not a separate colour.

### Secondary
- **Window Orange** (`accent`): the moving 365-day window. In the example card it is the band and its grip on the month chart, the key square beside "365 dana" and "Bilo kojih 365 dana", and the meter of the 365-day tile. In the model of the year it is the glass case over twelve months (its frame at full strength, its fill at 8% and its floor at 10%), the ceiling of the post that carries the 8.000.000 limit, and the ground of the small "365 dana" tag on the case, whose text is ink. The model reads the token itself. In the limit captions it is the 8.000.000 figure and, where the model is not moving, twelve cells of the 24-cell strip. A draft (an invoice not yet issued, switched on in the example) is drawn as an orange hatch and its switch turns orange when on, because a draft is a "what would this do to the window" question. Orange has no interface use: it is not a button, not the focus ring and not the mark of the current page.
- **Accent Soft** and **Accent Softer** (`accent-soft`, `accent-softer`): the fill of the window band (a vertical fade from the first to the second) and the pressed draft switch.
- **Danger** and **Danger Soft** (`danger`, `danger-soft`): a problem. Danger (`#b8400f`, 5.1:1 on paper, 5.6:1 on white) is the border of an invalid input, the message under the calculator's rows, the error line of the contact form, and the figure in a tile when its limit is exceeded. Danger Soft (`#fff4ee`) is the ground of the note inside a tile when its limit is near or exceeded. Both apply to either tile, so a warning about the calendar year does not use the window's tokens. The hue is close to the window's orange (a dark orange-red, and the same pale value as Accent Softer); what separates them is the name and the job, not a different colour family.

### Neutral
- **Paper** (`paper`): the page background, the header row of small tables, and on the ink foot the text, the name and the ground of the mark.
- **Surface** (`surface`): cards, panels, inputs, quiet buttons, the invoice sheet, the capsule of the current page in the head, the captions over the model and the sum tags on its towers.
- **Tint** (`tint`): full-width bands (`.sec--tint`), the tinted panel, chips, meter tracks, the empty cells of the 24-cell strip in a limit caption, block quotes and inline code in reading pages, the account box beside a text.
- **Ink** (`ink`): text, including all text on green; the ink button and the account capsule in the head; the ground of the foot; the focus ring; the calendar-year meter and key square; domestic-client columns; the tooltip. In the model it is the blocks of domestic invoices, the ceiling of the calendar-year post, the shadows, the two years on the table, and every name: both limits over their posts, both running sums and the text of the "365 dana" tag (see Scene materials).
- **Ink 2** (`ink-2`): secondary text: leads, body copy inside panels and captions, links in the head at rest.
- **Ink 3** (`ink-3`): the quietest text: notes, hints, captions, meta lines, placeholders, the note under the hero's actions, the unit under a figure in the model and the month names on its table; the dashed ring of a planned plan row.
- **Line** (`line`): card borders and dividers inside cards.
- **Line Strong** (`line-strong`): borders of controls, and the rules of lists that sit directly on paper (questions, guides, facts, notes).

### Literals in the CSS that are not tokens
These are used once or twice and have no custom property. They are recorded so nobody mistakes them for new tokens: `#2b2f36` (ink button hover), `#a9aca4` (input border on hover, link underline in reading pages), `#a3a8b1` (foreign-company segment of a column, and the foreign blocks in the model), `#ffb391` (the light stripe of the draft hatch), `#d4d7dc` (soft text in the dark tooltip). On the green closing panel: `#3a3f33` (secondary text, 8.4:1 on green) and ink at 40% (`rgb(21 23 26 / 0.4)`, the rule under the "more" link). `rgb(74 104 0 / 0.55)` is Brand Ink at 55%, the hover shadow of the green button. On the head's bar: white at 74% (`rgb(255 255 255 / 0.74)`, its ground), white at 70% (its inner edge), ink at 7% (its outer ring), ink at 26% (its shadow), ink at 6% (the wash under a link on hover); the account capsule hovers `#2b2f36`, like the ink button. On the foot: paper at 72% (text), paper at 62% (the notes) and paper at 14% (its two rules). `rgb(0 0 0 / 0.5)` is the shadow of a sum tag in the model. White text on ink is written as `#fff`.

### Scene materials
The model of the year is drawn by three.js. It takes four colours from the page's custom properties when it opens (`YearStage.tsx` reads `--ink`, `--ink-3`, `--accent` and `--line-strong` and passes them on; `world.ts` builds its materials from them), so a change of one of those tokens reaches the model. Three more are literals in `world.ts`. They are materials under a light, so what is seen on the page is lighter on a top and darker on a face than the value.
- **Ink** (the token, roughness 0.58): the blocks of invoices to domestic clients and the ceiling of the calendar-year post (roughness 0.6).
- **Foreign grey** (`#a3a8b1`, a literal, the same value as the chart's grey segment; roughness 0.7): the blocks of invoices to foreign companies. They stand on top of the domestic ones and stay behind when the 365 days are added up.
- **Window Orange** (the Accent token): the frame of the glass case (unlit, at full strength), its fill at 8% and its floor at 10%, and the ceiling of the 365-day post (roughness 0.6).
- **Pole** (`#c9c9c1`, a literal, roughness 0.8) and **Post foot** (`#dedfd8`, a literal, roughness 0.9): the two posts and the plates they stand on.
- **Shadow** (the Ink token at 20%): the only thing drawn on the table. The table is the page itself: the canvas is transparent and the model stands on paper.
- **Words on the table:** the month names in Ink 3, all at full strength (5.0:1 on paper), and the two years in Ink between brackets in Line Strong, drawn into the picture in the page's typeface.
- **Light:** a white sky light (strength 1.5, ground `#dcdcd4`) and one white sun from the upper left and a little behind (strength 2.4). Tops are lit, the faces towards the reader stay dark, and shadows fall to the right and towards the reader.

### Named Rules
**The Two Colours Rule.** There are two colours and each has one job. Green is the brand; orange is the 365-day window. Neither stands in for the other, and no third hue is added for a new status, category or highlight.

**The Green Is The Brand Rule.** On a light surface Brand Green is allowed in four places: the green button for the main action of a page, the highlighter stroke under the hook, the closing panel, and the text selection. As a tick or a hover colour on a light surface it is Brand Ink. On a light surface green always sits under ink text and is never a text colour itself. On the ink foot it is the green button, the colour of a link on hover and the focus ring. It is never data: no column, meter, key or block is green.

**The One Orange Rule.** Orange means the 365-day window: its band and grip, its meter and key, its glass case in the model and the ground of the case's tag, the 8.000.000 figure of a limit caption, the ceiling that stands for that limit and its cells, and the drafts that would fall into it. In data, ink is the calendar year and orange is the 365 days. Orange is not a button, a focus ring, a link mark or an error; form errors use Danger.

**The Small Orange Rule.** Orange is a band outline, the frame of a glass case, a meter, a key square, a ceiling, one figure. Where it covers an area it is a wash: the band's pale fade, the case's fill at 8%. It is never the background of a section, a card or a page.

**The Green First, Ink Second Rule.** The main action of a page is the green button. The ink button is for a second action that still has to read as a button: the submit button of a form, and the action on the green closing panel, where a green button would disappear. The account capsule in the head is ink for the same reason.

**The One Dark Ground Rule.** The foot is ink and the page ends on it. No other page, band or panel is dark.

## Typography

**Display and Body Font:** Sofia Sans (with Helvetica Neue, Arial, sans-serif), variable weight, loaded as `--font-text` and used as `--font-sans`.
**Label Font:** Sofia Sans Condensed (with Arial Narrow, Arial, sans-serif), loaded as `--font-label` and used as `--font-narrow`.

**Character:** One family for everything a person reads, at its regular width and in sentence case. Headings are heavy and slightly tightened; body text is 17 px with a 1.6 line height. Both widths are downloaded at build time by `next/font` and served from the site itself, with the `latin` and `latin-ext` subsets and `display: swap`.

### Hierarchy
- **Display** (800, `clamp(2.5rem, 1.2rem + 4.2vw, 4.25rem)`, 1.04, -0.022em): the page heading of the landing page, pricing, the calculator, the guides index and the 404. In the hero the second line sits on a green highlighter stroke, and the heading's column is at most 40rem wide.
- **Headline** (800, `clamp(1.9rem, 1.2rem + 2.2vw, 2.75rem)`, 1.08): section headings, and the title of a reading page.
- **Title** (750, 1.375rem, 1.2, -0.012em): headings inside panels and cards, second-level headings in reading pages (there at 1.25 line height), plan names on the pricing page. Panel titles on the home page scale up to `clamp(1.5rem, 1.1rem + 1.2vw, 1.875rem)`.
- **Figures** (800, tabular figures through `.num`): the two limits `clamp(2.5rem, 1.6rem + 3vw, 3.75rem)` at line height 1 and -0.03em (in a caption over the model `clamp(2.5rem, 1.8rem + 2vw, 3.25rem)`, 2.25rem on phones); the figure in a limit tile `clamp(1.9rem, 1.1rem + 2vw, 2.5rem)`; a plan price 3rem; the conversion example `clamp(1.25rem, 1rem + 1.1vw, 1.625rem)` at 650.
- **Lead** (400, `clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)`, Ink 2, at most 62ch): the paragraph under a heading.
- **Body** (400, 1.0625rem, 1.6): running copy. Reading pages use the same size at 1.7 and a 68ch column.
- **Steps below body**, each with a job: 1.125rem (a question in the accordion, third-level headings in reading pages), 1rem (the name in the head, tile names, row titles, the period under a limit figure), 0.9375rem (secondary text, field labels, tables, small buttons, links in the head, the foot, the example's line in a limit caption), 0.875rem (notes, hints, meta lines, the notes in the foot), 0.8125rem (captions, chips, the tooltip, the example table), 0.75rem (chart labels).
- **Foot name** (800, `clamp(1.5rem, 1.2rem + 1vw, 2rem)`, 1.1, -0.02em): the product's name in the foot, in paper.
- **Names in the model** (line height 1.15): the limit over a post at 1.0625rem and 750 (0.9375rem on phones), in ink for both limits, with its unit under it at 0.75rem and 550 in Ink 3; the "365 dana" tag at 0.8125rem and 750, ink on orange; the running sum on a tower at 0.9375rem and 750 in tabular figures, in ink for both. The month names and the two years on the table are drawn into the picture at 600 and 750.
- **Narrow label** (Sofia Sans Condensed, 500 to 600, 0.75rem or 0.8125rem, line height 1): the amount scale beside the chart, the value above a column, the month letters under the chart, and the header cells of the example KPO table.

Weights in use: 400 for text, 550 for the example's line in a limit caption and the unit under a figure in the model, 600 and 650 for labels and small emphasis (650 for links in the head), 700 for buttons, links and names, 750 for titles and for names in the model, 800 for headings and figures. 500 appears only in narrow labels and a few quiet tags.

### Named Rules
**The Sentence Case Rule.** Nothing is set in capitals. The stylesheets contain no `text-transform` and no positive letter spacing; headings and figures are tightened (-0.012em to -0.035em), everything else is untracked.

**The Narrow Is For Labels Rule.** Sofia Sans Condensed is allowed in four places, all at 0.8125rem or smaller: the chart's amount scale, column values, month labels, and the header of the example KPO table. It is never used for a heading, a button, a figure or a sentence.

**The Highlighter Rule.** Emphasis inside a heading is a highlighter stroke: a band of Brand Green 0.66em tall behind the lower part of the words, with corners of 0.14em, and the words stay ink. It is not a text colour, an italic or a size change. It is built once, on the second half of the hook, and a page carries at most one.

## Layout

The page is a single centred column: `width: min(100% - 2 * gutter, 1200px)`, with a gutter of `clamp(20px, 4vw, 40px)`.

Sections are spaced by one value, `--sec` = `clamp(72px, 9vw, 128px)`, as top and bottom padding. Two sections in a row on the same background drop the top padding of the second, so the distance between them is one `--sec`, not two. A tinted band (`.sec--tint`) runs the full width of the window and keeps both paddings. The footer starts one `--sec` below the last block.

The head does not take a band of its own. It keeps a strip `--head-h` tall (76 px, 68 px on phones) at the top of the page's flow and lets everything through but its bar, which is centred, as wide as its content, and stays 14 px (10 px on phones) under the top edge of the window. Anchors stop 16 px below the strip. The home page pulls its opening up under the strip, so the model starts at the top of the window.

Inside a section the layout is two columns of unequal width (for example 1 to 0.86, 0.8 to 1.2, 1.15 to 0.85), with a column gap of `clamp(32px, 6vw, 88px)`. Sections whose right side is a list or a form (questions, the comparison table, contact) put the heading in a narrow left column (0.5 to 1). Cards that sit side by side are 16 px to 24 px apart. A lead sits 14 px to 20 px under its heading; a "more" link 28 px under the text it follows.

Each grid collapses to one column on its own, where its content stops fitting: between 760 px and 1080 px depending on the block (11 media breakpoints in all, from 360 px to 1080 px). The example card responds to its own width with container queries (620 px, 860 px, 1060 px), so it behaves the same on the home page and in the calculator. On phones (760 px and under) the head's bar clips the product name beside the mark (it is still read out), hides the account capsule, and keeps the mark, the three links and the sign-in link in one row with 12 px of side padding each (9 px and 0.875rem at 360 px and under); there is no menu button.

Text measures: lead 62ch, notes and answers 66ch, reading pages 68ch with a side column of 240 px to 300 px for the contents and the account box; the hero's heading 40rem and its lead 34rem; the text of a limit caption 54ch.

### The stage: the opening of the home page
The opening and the two limits are one block (`.stage` in `src/styles/stage.css`, markup in `src/components/scene/YearStage.tsx`) that is laid out in three ways. The state is an attribute on `<html>`, set by an inline script before the first paint, on the home page only (`SiteDocument.tsx`), and kept by the component.

- **No attribute** (no JavaScript, no WebGL 2, or the graphics context was lost): the words of the opening, then the two limits as an ordinary section inside the page column: the heading and the introduction across, and under them two white cards side by side, 20 px apart (one column under 860 px). Each card has its figure, its period, a strip of 24 cells, its text and the line with the example's sum. The canvas is not shown.
- **`data-scene="still"`** (reduced motion): the same layout, except that the opening is as tall as the window (100svh) and the model stands still behind it, in a picture of the same height.
- **`data-scene="on"`**: the picture stays in the window (sticky, 100lvh) behind the whole block. The opening fills the first window. Each of the three texts (the introduction, the calendar year, the 365 days) then gets a window of its own and passes over the model as a white card at most 27rem wide, at the left of the page column and in the middle of the window's height. The last one gets 1.3 windows and starts 32vh down, because its sum is still being added up when the words arrive. Under 760 px the cards stand at the top of the window, 20 px under the head's strip, with tighter padding. The 24-cell strips are hidden, because the model shows the same thing. The example to try follows closely: its top padding drops to `clamp(24px, 4vw, 56px)`.

The model is fitted to the window in `src/components/scene/run.ts`. A window narrower than 760 px, or taller than 1.05 times its width, gets its own camera path, with the words above the model (`pose.ts`). In the resting view the row of months has to fit between the opening's words (28 px under them) and the lower edge of the window (14 px above it): the camera steps back in steps of 6%, up to 2.2 times its distance, and the picture is moved down until it does. A window with less than 150 px left under the words opens without the model, which stands below the lower edge and comes up with the first scrolling. A frame has at most 3.2 million pixels at a pixel ratio of at most 2; a device that cannot keep up gets fewer pixels (down to half), not fewer frames.

## Elevation & Depth

The system is flat. Grouping is done with background (paper, surface, tint), with 1 px hairlines and with space. Cards have a 1 px Line border and no shadow, with the exceptions below. Two things have depth of their own: the head's bar, which floats over the page, and the model of the year, whose blocks cast soft shadows on the paper.

### Shadow Vocabulary
- **Card** (`--shadow-card`: `0 1px 2px rgb(21 23 26 / 0.04), 0 16px 40px -16px rgb(21 23 26 / 0.14)`): the example card, the Pro plan card, and the captions that pass over the model (only while it moves; with the model still or absent they are flat cards).
- **Sheet** (`--shadow-sheet`: `0 1px 2px rgb(21 23 26 / 0.06), 0 24px 48px -20px rgb(21 23 26 / 0.22)`): the invoice sample, which is a sheet of paper lying on the band. It lifts 4 px on hover.

Four literal shadows sit outside the tokens, each tied to one element: the green button on hover (`0 10px 24px -12px rgb(74 104 0 / 0.55)`, gone again when pressed), the tooltip on the chart (`0 8px 24px -8px rgb(21 23 26 / 0.4)`), the head's bar (`inset 0 0 0 1px rgb(255 255 255 / 0.7), 0 0 0 1px rgb(21 23 26 / 0.07), 0 12px 32px -14px rgb(21 23 26 / 0.26)`: a light inner edge, a faint outer ring and a soft drop), and a sum tag on a tower of the model (`0 6px 16px -8px rgb(0 0 0 / 0.5)`). A ring drawn as a shadow (`0 0 0 1px` in Line) outlines the capsule of the current page and the round mark in the head. In the model the shadows are real: one light, soft edges, ink at 20% on the paper.

### The head's bar
The bar lies over the paper, the model of the year, panels and pictures, so it brings most of its own ground along: white at 74% with an 18 px blur and 1.6 saturation of what is behind, plus the edge, ring and shadow above. This is the only blur in the system. With `prefers-reduced-transparency: reduce` the ground is solid white without blur. In forced colours the bar gets a 1 px border and the current page is underlined. The bar looks the same at the top of a page and further down, and needs no script.

### Hairlines
- **Line**, 1 px: the border of every card and panel, dividers inside a card (between the two tiles, above the legend, between form rows, above the example's line in a limit caption), and the ring around the current page's capsule and the mark in the head.
- **Line Strong**, 1 px: the border of inputs, quiet buttons, step buttons and the draft switch; the rules of lists on paper (questions, guides, facts, explanation notes); the base line of the chart; the underline of a "more" link.
- **Ink**, 1 px: used sparingly to pick one thing out: the border of the Pro plan card, the rule under the comparison table's header, the rule under the current year below the chart.
- **Dashed**: grid lines of the chart (Line) and the "today" marker (Ink 2).
- **Paper at 14%**, 1 px: the two rules in the foot.

### Named Rules
**The Flat Paper Rule.** A new surface gets a 1 px Line border and no shadow. The card shadow is for a card that lies on something: the example card, the Pro plan, and a caption over the model. The sheet shadow is for the paper sheet. The head's bar is the one floating surface.

**The Cards Hold Something Rule.** A card is used where it holds a real object: the example, a plan, a form, a table or a sample. Copy and lists sit directly on paper between hairlines. The one exception is a text that passes over the model: it gets a white card as its ground, because words are not set straight on a picture.

## Shapes

Corners follow the role of the element, not its size.

- **Controls, 10 px** (`--r-control`): buttons, inputs, the chart's step buttons, the skip link, block quotes and table frames in reading pages. Small items inside a card use the same value: the note inside a tile, the tooltip, the top corners of the window band.
- **Panels, 20 px** (`--r-panel`): the example card, plan cards, panels, the form cards, the "in preparation" box, the account box beside a text.
- **Paper sheets, 6 px** (`--r-sheet`): the invoice sample only.
- **Full** (999 px or 50%): chips, the head's bar with its capsules and its round mark, the "planned" tag in a plan row, the draft switch and its round box, meters, the grip on the window, the round arrow of a guide row, and the tags in the model (the "365 dana" tag and the sums).

Three literal values sit outside the tokens. A box nested inside a 20 px panel uses 14 px (the frame around the two tiles, the account box inside the calculator's result card). The closing panel uses 28 px. The mark in the foot uses 12 px. Tiny data shapes use 2 px to 4 px (key squares, column tops, the cells of a limit strip, inline code, the focus ring).

Icons are five inline SVG marks drawn with a 2 px round stroke in the current colour: arrow, chevron, tick, dash, and a dashed ring that means planned. The brand mark is the "pp." logo as an image (`src/assets/logos/logo.png`): on a 30 px white circle in the head, on a 44 px paper square in the foot.

The model has its own geometry, in units of a month: blocks on a square base 0.6 wide with slightly rounded edges, a glass case drawn as twelve thin bars around a faint fill, and thin square posts that carry a flat rounded ceiling over a plate.

## Components

### Buttons
- **Shape:** 10 px corners, 50 px tall, 22 px side padding, 700 weight at 1.0625rem, an optional 16 px arrow after the label. The small size is 40 px tall with 16 px padding and 0.9375rem text.
- **Primary:** Brand Green background, ink text (13.9:1), a 1 px inset Brand Edge. On hover it turns Brand Strong, rises 1 px and gets a short green shadow. This is the main action of a page: "Otvori besplatan nalog" in the hero, on the free plan, in the calculator's result, beside a guide and on the 404, and in the small size in the foot.
- **Ink:** ink background, white text; hover lightens the background to `#2b2f36`. A second action that still has to read as a button: the submit buttons of the calculator and the contact form, and the action on the green closing panel. (The account capsule in the head is ink as well, but it is a link in the bar, not this button.)
- **Quiet:** white background, 1 px Line Strong border, ink text; the border turns ink on hover. Secondary actions and the calculator's helper buttons.
- **States:** the arrow moves 3 px right on hover; the button moves 1 px down when pressed; disabled is 60% opacity. Colour, border and movement take 0.18 s, the shadow 0.25 s.

### Links
- **"More" link:** 700 weight, no underline, a 1 px Line Strong bottom border 2 px under the text and a 14 px arrow. On hover the border turns ink and the arrow moves 3 px. On the closing panel the border is ink at 60% (4.4:1 on the green) and turns ink.
- **Links in running text:** underlined, 1 px thick, 0.2em under the baseline, in the text colour. In reading pages the underline is grey and turns ink on hover.
- **Side navigation links:** no underline at rest; ink and underlined on hover.
- **Foot links:** paper at 72%, no underline, at least 32 px tall; Brand Green on hover.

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
- A bar that floats over the top of every page (`src/components/site/Head.tsx`; `.head` and `.pill` in `src/styles/base.css`): fully round, 5 px of padding, as wide as its content, centred, and it stays on screen. Its ground, edge and shadow are described under Elevation, its place in the page under Layout.
- Everything in it is a capsule 42 px tall and fully round, at 0.9375rem and 650, with 16 px of side padding and 2 px between capsules. From the left: the brand (the logo on a 30 px white circle with a Line ring, then the name at 1rem and 800), three links, the sign-in link, and the account capsule (ink ground, white text, `#2b2f36` on hover, like the ink button).
- States: a link is Ink 2 at rest; on hover it turns ink on a wash of ink at 6%; pressed, it shrinks to 97% (0.14 s). The current page is ink in a white capsule with a Line ring and is marked `aria-current`. The brand is never put in a capsule, so on the home page nothing in the bar is marked. Focus is the ink ring drawn 2 px inside the capsule.
- On phones the name is clipped and the account capsule is hidden (see Layout).
- A skip link ("Preskoči na sadržaj") is the first element and appears on focus. The head is not printed.

### Foot
- The one dark ground (`src/components/site/Footer.tsx`; `.foot*` in `src/styles/base.css`): ink, one `--sec` below the content, with `clamp(48px, 6vw, 80px)` of padding above and 28 px below, and text at 0.9375rem in paper at 72%.
- Top: two parts, 5 to 7 (one column under 900 px). On the left the name in paper beside the logo on a 44 px paper square, one sentence about the product (1.0625rem, at most 24em) and the small green button. On the right three columns of links (Sajt, Aplikacija, Pravno; two columns under 620 px), each under a head in paper at 700.
- Links have no underline, are at least 32 px tall and turn Brand Green on hover. Focus inside the foot is a Brand Green ring.
- Below, each under a rule in paper at 14%: the notes (operator, payments, content note) in paper at 62% at 0.875rem, at most 78ch; then the copyright line and a link back to the top.
- In print the foot loses its ground and takes the page's text colour.

### Example card: tiles and month chart
The signature component, used on the home page (in its own section, "Probajte na primeru", after the two limits) and above the calculator.

- **Card:** white, 20 px corners, 1 px border, the card shadow, padding `clamp(18px, 2.4vw, 28px)`. On the home page its head holds the "Primer" chip, a title in Ink 2 and a hint in Ink 3; once the visitor changes anything the hint is replaced by a text button that restores the example.
- **Tiles:** two limits side by side in one frame (1 px border, 14 px corners, a hairline between them; stacked when the card is under 620 px). Each tile has a 10 px key square and its name (ink for the calendar year, orange for the 365 days), the limit on the right in Ink 3, the amount left as the tile figure in ink with its unit beside it (it counts to its new value when the window or a draft changes), an 8 px round meter on a tint track (ink or orange), and a line with the amount used, the percentage and the period. Near a limit or over it, a note on Danger Soft appears inside the tile; over the limit the figure turns Danger and shows the overrun.
- **Month chart:** 24 months as columns on a plot `clamp(170px, 20vw, 216px)` tall with two dashed grid lines and an amount scale in narrow labels. A column is at most 30 px wide with 4 px top corners and stacks three kinds of invoice with a 1.5 px gap: domestic clients in ink, foreign companies in grey (`#a3a8b1`), drafts as an orange hatch. From 1060 px of card width each column carries its total above it.
- **The 365-day window:** a band over the columns, filled with a fade from Accent Soft to Accent Softer and outlined in 1.5 px orange on the top and both sides, with a small orange grip pill at the top. It can be dragged, moved one stop at a time with two 34 px step buttons above the chart, or moved with the keyboard. It only rests on fixed stops.
- **Around the plot:** a dashed "danas" marker, month letters in narrow labels (future months in Line Strong), the two years under them with an ink rule under the current one, and a dark tooltip with a month's breakdown on pointer hover.
- **Under the chart:** a legend with 10 px swatches and, on the home page, the draft switches: 38 px round pills with a round tick box, which turn Accent Softer with an orange border and an orange ticked box when on.

### Model of the year
The picture behind the opening of the home page: the example year as objects standing on the page. It lives in `src/components/scene/` (`world.ts` the model, `pose.ts` the camera's path, `run.ts` the loop and the fit to the window, `YearStage.tsx` the markup, the three states and the example's figures) and is drawn with three.js, which is loaded after the first paint.

- **The row:** 24 months stand in a row, one block for each kind of invoice: domestic clients in block ink, foreign companies in grey on top. A million dinars is two months high. On the table under the row lie the month names and the two years.
- **The 365 days:** an orange glass case over twelve months, with a small "365 dana" tag on its near upper corner: a fully round orange ground with ink text (5.2:1), 3 px by 9 px of padding. At rest its right edge is today.
- **The two limits:** two posts at the end of the row, each carrying a ceiling at the height of its limit: ink for 6.000.000, orange for 8.000.000. Over each ceiling stands its figure with its unit ("limit za godinu", "limit za 365 dana"). Both figures are ink; the ceiling under each says which limit it is.
- **Adding up:** a limit is a sum, so the model adds up by moving. As the page is scrolled, the blocks of the calendar year leave their months and stack under the 6.000.000 ceiling, then go back; the case steps aside for that, because that sum is not about it. Then the case slides to the 365 days with the most domestic turnover and the domestic blocks inside it stack under the 8.000.000 ceiling; the grey blocks stay behind. A stacked block is 1.75 times wider each way and lower by the same volume, so a tower of twelve months fits in the picture. A white tag on the face of each tower shows the running sum in ink, in whole thousands while blocks are on their way and exact once they stand; it ends on the figure the caption quotes.
- **Names are HTML, not pixels:** the tags (`.tag*` in `src/styles/stage.css`) are placed over the canvas a frame at a time and fade in 0.24 s on `--ease`. The whole picture, tags included, is hidden from assistive technology and takes no pointer; every figure it shows is also written in the captions.
- **Three states:** moving, standing still (reduced motion), absent (no JavaScript, no WebGL 2). Layout says what each does to the page, Motion how the model moves.

### Limit captions
The words of the two limits (`.cap*` in `src/styles/stage.css`). Each limit has its figure (ink for 6.000.000, orange for 8.000.000) with its period under it at 1rem and 650 in Ink 2, a text in Ink 2 of at most 54ch, and above a hairline the line with the example's own sum at 0.9375rem and 550 in ink.
- **Over the moving model:** each of the three texts (the introduction and the two limits) is a white card at most 27rem wide: 1 px Line border, 20 px corners, the card shadow, padding `clamp(22px, 2.4vw, 30px)` (18 px by 20 px on phones).
- **With the model still or absent:** the introduction sits on paper; the two limits are white cards with a 1 px Line border, 20 px corners, padding `clamp(24px, 3vw, 32px)` and no shadow. Each carries a strip of 24 cells 14 px tall (3 px corners, 3 px apart, tint when empty): the calendar year fills the last twelve in ink, the 365 days fill twelve in orange (the eighth to the nineteenth). The strips do not move.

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
What moves by itself lives in `src/styles/motion.css` and, for the model, in `src/components/scene/run.ts`; feedback stays with each control. Each kind has a reason.

- **Two easings.** `--ease`, `cubic-bezier(0.2, 0.8, 0.2, 1)`, for feedback and for every fade. `--ease-out`, `cubic-bezier(0.16, 1, 0.3, 1)`, for arrivals: fast at the start, a long settle. The model eases in code (`curve.ts`): a quartic ease-out for what arrives, smooth steps for everything tied to the camera's place.
- **1. The first screen** (the home page, once per load). The two lines of the hook, the lead, the actions and the note settle one after another: a fade and an 18 px rise over 0.8 s, at 0, 70, 140, 210 and 270 ms. The highlighter is drawn from left to right in 0.75 s from 480 ms. Behind them the model arrives once three.js has loaded: the picture fades in over 0.6 s on `--ease` and the camera comes down by itself, in 4.6 s, from above the whole table to the resting view, while the months grow out of the table from left to right (from 4% to 66% of the way), the two posts stand up (34% to 80%) and the glass case is set over the 365 days (66% to the end). A reader who starts scrolling does not wait: the camera's own way hurries to its end. A reader who arrives more than 60 px down the page gets the model already standing.
- **2. The model follows the page** (the moving state only). One number says where the camera is, so it can be stopped and turned back: scrolling takes it to the calendar year and its post, then to the 365 days and theirs, then away as the page moves on. The camera follows softly, making up about two thirds of the remaining way every 0.16 s. The sums are tied to the same number, not to a clock: each block's flight takes two fifths of its stack's stretch, later blocks set off later, and scrolling back takes a tower apart again. The picture is drawn only while it is in the window and something has changed.
- **3. The example to try** fills in the way a year does when it comes into view. The card rises 32 px from 98.5% size (opacity 0.5 s, movement 0.9 s). From 260 ms the months grow from the base line one after another (0.7 s each, 34 ms apart), their totals fade in behind them from 540 ms, the two meters run up in 1.5 s, and the two "left" figures count down from the limit to their value over the same 1.5 s. At 1.14 s the 365-day window is laid over the months from left to right (0.9 s), then the "danas" marker (1.74 s) and the grip (1.84 s) fade in, and the grip gives one nudge of 7 px to each side (1.1 s from 2.14 s) because it is there to be dragged. A card that is already on screen when the page comes alive does none of this.
- **4. Five pieces arrive when they come into view**, each as what it is, and each once. The invoice is put on the table (from 56 px lower and turned 2.4 degrees; 1 s). The example KPO table gets its rows, 160 ms apart. The conversion is worked out from left to right, 120 ms apart, and what it counts toward comes last. The two plan cards are dealt, 110 ms apart (a 32 px rise, 0.8 s). The closing panel opens from its middle (0.9 s) and its content rises 14 px a quarter second later. In all five, opacity runs on `--ease` in 0.3 s to 0.5 s and movement on `--ease-out` in 0.5 s to 1 s.
- **5. Words beside a picture settle in** (`.rise`). The heading and text that stand next to the example, the invoice, the plan cards and the "in preparation" box rise 12 px, a line after a line (opacity 0.4 s, movement 0.55 s, 60 ms apart, 180 ms at most). Headings and text elsewhere, and whole sections, do not move.
- **6. Feedback.** Colour and border changes take 0.15 s to 0.18 s; a button press moves 1 px in 0.18 s (step buttons and draft switches in 0.12 s); a capsule in the head shrinks to 97% in 0.14 s when pressed; arrows move 3 px; the green button rises 1 px and its shadow comes in over 0.25 s; the invoice sheet lifts 4 px in 0.3 s; the accordion chevron turns in 0.2 s. Data eases to its new value: the window slides to its stop in 0.28 s (0.12 s while it is being dragged), columns change height in 0.35 s, meters in 0.45 s, and the two figures count to their new value in 0.42 s. An answer opens and closes in 0.34 s (height on `--ease-out`, opacity in 0.25 s) in browsers that can animate to an automatic height (`interpolate-size`); elsewhere it jumps, as before.
- **Nothing loops.** The stylesheets contain no repeating animation; the sliding cells of the earlier limits diagram are gone.
- **Visible by default.** No start state is unconditional. The hook's sequence is declared only inside `prefers-reduced-motion: no-preference` and needs no script. A piece that arrives is marked in the markup (`data-seen`) and is simply visible; the script (`SiteMotion`) holds it back only if it is still below the screen when the page comes alive (its top lower than 92% of the window's height), lets it in once its top is 14% of the window's height into view, and shows whatever is still waiting when it stops watching. Ten pieces are marked on the home page: the example card, the invoice, the KPO table, the conversion, the plan cards, the closing panel and four groups of words. The model's picture is not shown until a script has set the state, and stays transparent until the model has been drawn. So without JavaScript the whole page is there.
- **What is animated.** In the stylesheets, on load and on arrival: only `transform`, `opacity`, `clip-path` and one `background-size` (the highlighter). The model is one canvas; its tags are moved with `transform` and shown with `opacity`.
- **Reduced motion** removes all of it: the hook's sequence and the answers' opening are not declared, the script holds nothing back, the figures are set without counting, every remaining animation and transition is cut to 0.01 ms, smooth scrolling is turned off, and the model is drawn once in its resting view and does not follow the page (the two limits are then an ordinary section). Changing the setting while the page is open starts the model over in the other way.
- **Print:** a piece that is still waiting is forced visible (opacity, transform and clip-path reset); the model and the head are not printed.

### Accessibility as built
- **Focus:** every focusable element shows a 2 px ink outline at 3 px offset (16.6:1 on paper, 13.9:1 on the green panel). Inputs use a 1 px offset and an ink border; the window on the chart a 2 px offset; a capsule in the head draws the ring 2 px inside itself. On the ink foot the ring is Brand Green (13.9:1).
- **Green:** on a light surface nothing but ink is set on Brand Green: 13.9:1, 12.4:1 on the hovered button, and 8.4:1 for the closing panel's secondary text. Green as text or as a tick on a light surface is Brand Ink (5.9:1 on paper, 6.4:1 on white, 5.5:1 on tint). The fill itself is 1.2:1 against paper and 1.3:1 against white, and its edge 1.5:1 and 1.7:1, so the shape of the green button and the highlighter stroke do not reach 3:1 against the page. They do not have to carry meaning alone: the button is read by its ink label. The rule under the "more" link on the green panel is 2.5:1; the link is read by its 700 weight ink text and arrow.
- **The current page in the head** is a white capsule on a nearly white bar, and its Line ring is far under 3:1. It does not rest on that: the current link is ink where the others are Ink 2, it is marked `aria-current`, and in forced colours it is underlined.
- **The foot:** paper at 72% on ink is 9.0:1, the notes in paper at 62% are 7.0:1, heads and the name in paper are 16.6:1, and a hovered link in Brand Green is 13.9:1. The two rules (paper at 14%, 1.5:1) are decoration.
- **Contrast of the greys:** Ink 3 is 5.0:1 on paper, 5.4:1 on white and 4.7:1 on tint. Ink 2 is 7.6:1 on paper and 7.1:1 on tint. Ink is 16.6:1 on paper. On the head's bar Ink 2 is 8.1:1 where the bar lies over paper and 4.7:1 where it lies over the ink foot (worked out for the 74% ground alone, without the blur).
- **Orange as text:** plain orange is used as a text colour in one place, the 8.000.000 figure of a limit caption, which is at least 36 px at 800 weight and sits on a white card (3.5:1, large text; orange is 3.2:1 on paper and 2.98:1 on tint, just under the 3:1 that large text needs, so the figure must not move onto a tinted band). There is no smaller orange text: in the model the 8.000.000 over its post is ink, and the "365 dana" tag is ink on orange (5.2:1), because white on orange is 3.5:1.
- **Meaning never rests on colour alone:** each tile names its limit in text; each column has a hidden sentence with its month, count and total; drafts are hatched as well as orange; rows that are not included have a dash and grey text; a planned row has a dashed ring and the words "U pripremi"; in the model each ceiling carries its figure and unit, and the caption says in words that invoices to foreign companies are not added to the 365 days.
- **The model is a picture:** it is hidden from assistive technology (`aria-hidden`), takes no pointer and holds nothing that can be focused. The headings, the two limits, their texts and the example's sums are ordinary HTML in all three states, in the same order.
- **The window is a slider:** `role="slider"` with its period as the value text. Arrow keys move one stop, Page Up and Page Down three, Home and End go to the ends; the two step buttons do the same by pointer. The new readings are announced through a polite live region once the window has settled.
- **Targets:** buttons 50 px (small 40 px), inputs 46 px, a capsule in the head 42 px, the draft switch 38 px, the chart's step buttons 34 px, a link in the foot at least 32 px, the remove button 44 px.
- **Without JavaScript:** all content, the two limits as an ordinary section, the example card with its figures, and the plans are in the HTML, and nothing waits to be revealed. The hook's sequence still plays; the model is absent. The accordion is native and works. The calculator form is a GET form that the server answers; the buttons that need scripting are hidden and a sentence explains what the submit button does. The contact form needs scripting and shows the e-mail address in its place. On the example card the window, the step buttons and the draft switches are drawn but do not respond. The head's bar floats and stays on screen without any script.

### Findings as of `7058d99`
Things the build carries that are not part of the system. They are listed so that they are not copied; this record changed none of them in the code. The findings of `abe74c4` about the model's lettering and colours, the account capsule's hover, the scroll mark, the unused keyframes and the two fades were fixed in `7058d99` and are no longer listed.
- **Class names without a rule.** `.pill__link` and `.foot__brand` are class names in the markup without a rule of their own. `.tag--cap-days` and `.tag--sum-days` no longer have one either; they are kept as hooks for the review checks.
- **The scene's mark tests for the interface.** The inline script in `SiteDocument.tsx` sets `data-scene` on the home page wherever the WebGL 2 interface exists, not where a context actually opens: when the model then fails to open, the home page is first laid out for it and falls back to the plain section once the attribute is removed.
- **`aria-labelledby` on a plain `div`** (`.sef__copy` in `Sections.tsx`) names nothing, because the element has no role.
- **The review report names an earlier commit.** `.impeccable/review/report.json` and its captures show the build with the model but carry `30efa42` as their commit, and they were made before `7058d99`; they are to be made again on the final commit.

## Do's and Don'ts

### Do:
- **Do** keep the page light: ink on paper, white cards with a 1 px Line border, tint for bands, and the ink foot as the one dark ground at the end.
- **Do** keep each colour to its one job: green is the brand, orange is the 365-day window.
- **Do** use the green button for the main action of a page, and the ink button for a second action that still has to read as a button (a form's submit, the green panel).
- **Do** set ink on green, and use Brand Ink where green has to be text or a tick on a light surface. Green as a text colour belongs to the ink foot only.
- **Do** pair ink with the calendar year and orange with the 365 days wherever the two limits appear together.
- **Do** set everything in Sofia Sans at regular width and in sentence case; make a heading heavier or larger, not wider or louder.
- **Do** pick a corner by role: 10 px for a control, 20 px for a panel, 6 px for a sheet of paper, fully round for a chip, a capsule or a tag; 14 px for a box nested in a panel.
- **Do** group with hairlines and space, and use a card only where it holds something real.
- **Do** space sections with `--sec` and keep the page inside the 1200 px column.
- **Do** request tabular figures (`.num`) for every amount and date, and write amounts with full stops between thousands (1.456.160).
- **Do** label invented figures as examples (the "Primer" chip, the captions under samples).
- **Do** give movement a reason, keep every start state conditional so the page is whole by default, and check each new one with reduced motion on, without JavaScript and in print.
- **Do** keep everything the model shows in the page's words as well: the picture is hidden from assistive technology and may be absent, so each figure in it is also written in a caption.
- **Do** build anything that depends on the model for its three states: moving, standing still, absent.

### Don't:
- **Don't** build a black or dark page, band or panel. The foot is the one dark ground; apart from it nothing larger than a button, a capsule or the tooltip is dark.
- **Don't** add texture: no grain, noise, paper effects or patterned backgrounds. The draft hatch is a data mark, not decoration.
- **Don't** use orange as a large field: no orange section, card, banner or hero background. The one large green field is the closing panel; don't add a second.
- **Don't** set type in capitals or in a condensed display face. Sofia Sans Condensed stays at 0.8125rem and below, in chart and table labels.
- **Don't** put a small decorative label (an eyebrow or kicker) above a heading. A chip is only for a fact such as "Primer" or "Nacrt".
- **Don't** add a dark mode by inverting tokens; the site is light only until one is designed.
- **Don't** add a third hue, and don't lend either colour to a new meaning: no orange for "new", "recommended", "sale", a button, focus or an error; no green for data.
- **Don't** add shadows to ordinary cards, and don't add glows or a second blurred surface. The only blur is the head's bar.
- **Don't** fade or slide in whole sections, and don't hide anything until a script reveals it. A piece that is an object (the example, a sheet, a table, cards, the panel) arrives as what it is, once; words settle in only where they stand beside such a piece. Headings and text elsewhere do not move.
- **Don't** put orange text smaller than a large figure on a light background, and don't set small white text on orange. Don't set text in Brand Green on a light surface at all.
