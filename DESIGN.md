---
name: Paušalni Prihodi
description: Traka. The year as one strip of film; invoices are marks on its frames and the limits are read off it.
colors:
  orange: "#ff6113"
  black: "#000"
  white: "#fff"
  ink-soft-on-black: "rgb(255 255 255 / 0.72)"
  ink-soft-on-white: "rgb(0 0 0 / 0.68)"
  ink-soft-on-orange: "rgb(0 0 0 / 0.78)"
  rule-on-white: "rgb(0 0 0 / 0.18)"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "min(calc((100cqi - 0.5px) / var(--em)), var(--fit-max, 7rem))"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2rem, 2.6vw + 1rem, 3.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.375rem, 0.8vw + 1.1rem, 1.75rem)"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.005em"
  numeral:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.125rem, 5cqi, 1.625rem)"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "'tnum' 1, 'lnum' 1"
  numeral-reading:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "min(calc(100cqi / 3.78), 9rem, 13vh)"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "-0.01em"
    fontFeature: "'tnum' 1, 'lnum' 1"
  body:
    fontFamily: "Sofia Sans, Arial, sans-serif"
    fontSize: "clamp(1rem, 0.25vw + 0.95rem, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  prose:
    fontFamily: "Sofia Sans, Arial, sans-serif"
    fontSize: "clamp(1.0625rem, 0.2vw + 1rem, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
  label-small:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "0.08em"
  label-tag:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "0.08em"
  label-note:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "0.02em"
  action:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.25rem, 0.6vw + 1rem, 1.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.01em"
  cue:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  film: "2px"
  input: "6px"
  window-small: "8px"
  window: "12px"
spacing:
  inset: "3px"
  space-1: "8px"
  phone-gap: "10px"
  space-2: "16px"
  space-3: "24px"
  space-4: "40px"
  space-5: "clamp(56px, 6vw, 96px)"
  space-6: "clamp(80px, 9vw, 144px)"
  pad: "clamp(16px, 1.6vw + 8px, 32px)"
components:
  window:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    rounded: "{rounded.window}"
    padding: "{spacing.pad}"
  window-small:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    rounded: "{rounded.window-small}"
    padding: "12px 14px"
  field-orange:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.black}"
    rounded: "{rounded.film}"
  action-plate:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.window}"
    padding: "12px 20px 12px 22px"
    height: "58px"
  action-plate-hover:
    backgroundColor: "{colors.black}"
    textColor: "{colors.orange}"
  action-outline:
    backgroundColor: "transparent"
    textColor: "{colors.black}"
    typography: "{typography.action}"
    rounded: "{rounded.window}"
    padding: "8px 18px 8px 20px"
    height: "48px"
  action-outline-hover:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
  cue:
    textColor: "{colors.white}"
    typography: "{typography.cue}"
    height: "44px"
  tool:
    backgroundColor: "transparent"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.window-small}"
    padding: "6px 12px"
    height: "36px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    rounded: "{rounded.input}"
    padding: "8px 10px"
    height: "44px"
  tag:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    typography: "{typography.label-tag}"
    rounded: "{rounded.film}"
    padding: "2px 7px 1px"
  mark-issued:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.black}"
    rounded: "{rounded.film}"
    height: "16px"
---

# Design System: Paušalni Prihodi

## Overview

**Creative North Star: "Traka: the year as one strip of film"**

A paušalac's year is drawn as one strip of film on a cutting bench. Months are frames, invoices are pieces of tape stuck on frames, and the two legal limits are numbers read off the strip. The whole system is built from what lies on such a bench: black ground, orange film with coarse grain, white windows punched through to hold copy, pins, tape, flags and grease-pencil marks. There is one ink and one type family, so rank comes from width (how many frame cells a thing spans) and from the fitted size of its type, never from a second colour or a decorative effect.

The system is dense and flat. Nothing floats, glows, blurs or fades in. What moves is physical: the bracket slides along the film and settles on a frame edge, a hung draft swings once and comes to rest, a new mark drops onto its frame. Status is drawn, not tinted: a cross, a notch, a punched corner, a flag, a pin. The mood is calm and exact, in keeping with a product that reduces worry about tax limits and never sells with fear.

This record was written from the build at commit 3babb63 (marketing site: landing, pricing, calculator, guides, legal pages, 404); the build was brought in line with it at 58116df (one orange constant, corner, hairline, headline and label tokens). The web application's working screens will take over this identity later, so the record separates what is the system from what belongs to the marketing site.

**Durable system (carries to every surface, including the app's working screens):**
- The palette and its contrast rules (Colors).
- Sofia Sans in three widths and the fitting rule (Typography).
- The frame-cell grid, with text on black one cell in (Layout).
- White windows, orange fields and the black plate action (Components).
- The vocabulary of marks and what each one means (Components, "Marks").
- The motion grammar: scrub and settle, swing once and damp, nothing fades in (Components, "Motion").
- State is a mark, never a hue (Colors, named rule).

**Marketing site only (Persuade surface; do not carry into working screens):**
- The 24-frame example strip with invented invoices in the first viewport, and its "PRIMER" tags. A working screen shows the user's own data and needs no such tag.
- The size of the limit numerals (117 px at 1440 px wide, 70 px at 390 px). They are that large to make the point of the page. On a working screen the readings keep their structure and tabular figures at a size that suits the task.
- The hook window, the orange action field beside it, the compact strip repeated at the top of every inner page, the perforated band between landing sections, and the per-section column placements of the landing page.

**Key Characteristics:**
- One ink: orange, with true black and white. No greys, no second accent.
- White appears only as windows that hold running copy, inputs and small tags.
- One family in three widths; display type is fitted to the width of its container.
- The grid is frame cells: 12 on phones and tablets, 24 from 1100 px.
- No cards, no shadows for depth, no gradients, no blur.
- Status is carried by drawn marks with a text name beside them.
- Motion has mass: it settles and damps; it never fades.

## Colors

One ink on black: tape-flag orange with coarse film grain, true black, and white only where the film is punched through.

### Primary
- **Tape-Flag Orange** (`orange`): the film of the strip, flat fields that carry an action or a result, the tape marks, the flag, small labels and frame lines on black, focus rings on black, text selection, the scrollbar thumb. As a surface it always carries its dark grain and black type. As type it is used only on black.

### Neutral
- **Bench Black** (`black`): the ground of every page (with light grain), frame windows on the film, the solid action plate, all type on orange and on white, borders of inputs and outline actions.
- **Punched White** (`white`): windows that hold running copy, inputs, small tags, the bracket and the pin rod, primary type on black.
- **Soft ink on black** (`ink-soft-on-black`): secondary text on black (captions, periods, notes). White at 72 %, about 10:1 on black.
- **Soft ink on white** (`ink-soft-on-white`): secondary text inside windows (hints, meta, placeholders). Black at 68 %, about 7.8:1 on white.
- **Soft ink on orange** (`ink-soft-on-orange`): secondary text inside an orange field, which `.soft` takes there. Black at 78 %, about 5.5:1 on orange.
- **Rule on white** (`rule-on-white`): hairlines between rows inside a window. Strong separators are 2 px solid black (on white or orange) or 2 px solid white (on black).

### Named Rules
**The One Ink Rule.** Orange is the only hue. Anything that seems to need a second colour (a warning, a success, a category) gets a mark, a weight or a border style instead.

**The State Is a Mark Rule.** State is never shown by hue alone. Paid, issued, foreign client, draft, today, not yet available, near the limit, over the limit, invalid, disabled: each has a drawn mark or a line style, and each has its name in text or in an accessible name. Where a colour does change with state (the top rule of a reading turns orange when the limit is exceeded), a mark changes with it and carries the meaning.

**The Pairing Rule.** Only these pairings carry text: white on black (21:1), orange on black (7.0:1), black on orange (7.0:1), black on white (21:1), and the three soft inks on their own ground. White on orange and orange on white are both 3.0:1 and never carry text; orange on white is allowed for a mark such as a tape bullet. Text on orange is black: solid, or the soft ink on orange (black at 78 %, 5.5:1).

**The Flat Field Rule.** Orange is a flat, grained surface with hard edges. It is never a gradient, a glow, a tint or a transparent overlay. On the landing page's first viewport it measures about an eighth of the screen (12 % to 14 % across the four first-viewport captures); further down, whole sections may be orange.

**The Focus Rule.** Focus is a 3 px solid outline at 3 px offset: orange on black, black on white and on orange, white on a mark that sits on the film. The ring follows the element's own corners; focus never changes an element's shape.

## Typography

**Display Font:** Sofia Sans Extra Condensed (with Arial Narrow, sans-serif)
**Body Font:** Sofia Sans (with Arial, sans-serif)
**Label Font:** Sofia Sans Condensed (with Arial Narrow, sans-serif)

**Character:** One family (Lettersoup's Sofia Sans, drawn with the Balkan languages in mind) in three widths. Extra Condensed in capitals for headings, numerals and actions; Condensed in spaced capitals for labels, links and small controls; the regular width for running text. Served from the site itself with `latin-ext` for š, č, ć, đ, ž.

### Hierarchy
- **Display** (800, fitted, line-height 0.92, capitals): headings set on a piece of film or in a window. The size is the container's width divided by the text's width in ems, capped by `--fit-max` (3.5 rem for section headings, 4 to 4.5 rem for the widest ones, 2.75 rem on phones, 1.75 rem below 380 px; section headings may wrap and never go below 1.5 rem).
- **Headline** (800, clamp 2 rem to 3.5 rem, line-height 0.95): page titles that are not fitted (calculator, 404, plan names, guide and legal titles). Capitals, except titles of Read pages, which stay in sentence case.
- **Title** (Condensed 750, clamp 1.375 rem to 1.75 rem, line-height 1.15): headings inside running text.
- **Numeral** (Extra Condensed 700 to 800, tabular lining figures): every amount. The "used" figure of a reading is 1.125 to 1.625 rem; a frame total is 0.8125 rem; a price is clamp 3.5 rem to 6 rem.
- **Numeral, reading** (800, `min(100cqi / 3.78, 9rem, 13vh)`, line-height 0.86): the two "left of the limit" figures. Marketing site only at this size.
- **Body** (400, clamp 1 rem to 1.125 rem, line-height 1.6): running copy in windows and on black. Measure 36 em or 44 to 66 ch.
- **Prose** (400, clamp 1.0625 rem to 1.1875 rem, line-height 1.65): guides and legal text, about 70 characters a line (35 em).
- **Label** (Condensed 700, 0.06 em, capitals; 0.75 to 1.0625 rem, set where it sits): names of readings, fields, rows and groups, and controls set as labels (navigation, cues, tools, the drag cue).
- **Label, small** (Condensed 750, 0.6875 rem, 0.08 em, capitals): edge print on the film (months, the year span). This is the smallest text size in the system. The year in January's edge keeps 0.01 em so it fits beside the month in a 52 px frame.
- **Tag** (Condensed 800, 0.08 em, capitals, 0.6875 to 0.75 rem): text on a tag stuck onto something (PRIMER, DANAS, NACRT).
- **Note** (Condensed 650, 0.02 em, sentence case): remarks in the label face (periods, meta lines, the note beside the plate, the editing cue). A disclosure summary takes the label weight with this tracking.

### Named Rules
**The Fitted Type Rule.** A display line is as large as its container allows, up to a cap. The text's width in ems is computed on the server from the font's advance widths (`src/lib/fit.ts`, with 3 % slack) and the browser divides the container's inline size by it. Nothing is measured in the browser and nothing shifts on load. Rank therefore follows span: a heading in a twelve-cell window is larger than one in a six-cell window.

**The Tabular Figures Rule.** Every number is set in tabular lining figures, with a full stop as the thousands separator (1.456.160), so figures hold their columns while the readings change.

**The One Large Thing Rule.** Section headings are capped well below the largest numerals on the same screen. One thing per screen is very large; everything else is a label next to it.

## Layout

The grid is the strip. A page is divided into frame cells: 12 columns up to 1099 px and 24 from 1100 px, where one cell is one month frame of the strip. There are no gutters; every child of the grid has a 3 px inline margin (half a frame line), so neighbouring blocks are separated by one 6 px frame line.

- **Placement.** Text on black starts one cell in and ends one cell before the edge (columns 2 to -2). Orange fields may run to the screen edge on purpose. The strip always spans the full width.
- **Rank by span.** Blocks are placed by cell counts (a window of 12 cells beside an orange field of 8, a reading window of 14 beside a side field of 8). Sections are asymmetric: no block is centred, and neighbouring sections do not repeat a placement.
- **Breakpoints.** 700 px (two columns of readings, side-by-side placement begins) and 1100 px (24 cells, the strip fits the screen). Below 380 px the opening tightens so hook, action, readings and strip still fit one screen.
- **Phones.** White windows span all 12 cells with a 10 px gap to the screen edge and keep their rounded corners; orange fields run edge to edge with square corners; text on black keeps its one-cell inset. The strip shows fewer frames at the same frame width (56 px minimum) and scrolls sideways; vertical swipes on it still scroll the page.
- **Rhythm.** Steps of 8, 16, 24 and 40 px inside and between blocks; 56 to 96 px between sections; 80 to 144 px before a full-width orange section. Window padding is 16 to 32 px, and up to 72 px in a reading window.
- **Density.** Working regions (the strip, the readings, the calculator rows) are tight, with 4 to 14 px between related items. Reading regions are loose. Sticky side fields hold their place 24 px from the top from 1100 px.
- **Touch targets.** 44 px minimum for links and inputs, 48 px for actions, 58 px for the plate. Small tools are 36 px and the bracket's step buttons 26 by 24 px.

## Elevation & Depth

Flat. There are no drop shadows, no blur and no layered tints. Depth is material: a window is a hole punched to white, the film lies on the black bench, a tag is taped on top, a draft hangs from a pin. Stacking is shown by overlap and by a hard edge.

### Shadow Vocabulary
`box-shadow` is used only as a zero-offset ring, never as a shadow:
- **Selected mark** (`box-shadow: 0 0 0 2px #fff`): the invoice whose amount is being shown.
- **Edge against the film** (`box-shadow: 0 0 0 1.5px #000` or `0 0 0 2px #000`): the bracket's posts and the inline editor, so white stays readable over orange.
- **Frame under the pointer** (`box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.55)`): an editable frame lifts its edge.

### Named Rules
**The No Shadow Rule.** If something needs to stand out from what is under it, give it a hard ring in the opposite of its ground, or move it. Never an offset, blurred or coloured shadow.

## Shapes

Two families of corner, taken from film. Windows are rounded (12 px; 8 px for small windows, tools, the editor, the bracket's bar and steps, and the monogram). Film, its frames and marks, orange fields and tags are nearly square (2 px). Inputs keep 6 px on purpose: a field you write in sits inside a window, and a corner smaller than the window's reads as a slot in it, not as a second window. There are no pills and no circles except the head of a pin.

Recurring silhouettes:
- **Perforation:** a small rounded rectangle (8 by 6 units, corner 1.6) repeated along an edge. Black when punched through film or an orange field, orange when it stands alone on black (the leader band at the head and foot of a page, the band between sections, the rule inside long text).
- **Punched corner:** the top right corner cut at 45 degrees (12 px on a frame, 22 px on a reading, 28 px on the 404 window).
- **Notch:** a triangular bite out of the left edge of a tape band.
- **Fold:** the flag's top right corner turned down.

Borders are solid and structural: 2 px black around inputs and outline actions, 1.5 px in the current text colour around tools, 2 px rules above readings and lists. Dashed and dotted borders are reserved for state (invalid, drop target, disabled).

## Components

### Buttons
Physical and blunt: capitals in Extra Condensed 800, with an arrow that moves 4 px on hover.
- **Plate (primary):** solid black, white text, 12 px corners, 58 px high (48 px in its compact form on phones). Used only for opening an account, and only on an orange field. Hover and press: the text turns orange. One plate per screenful.
- **Outline (secondary):** 2 px black border, black text, 12 px corners, 48 px high (44 px small). Black on orange and on white; on the black ground it turns white (white border and text, hover fills white with black text), so no ground produces black on black. Hover and press: fills black with white text. Disabled: 70 % opacity with a progress cursor.
- **Cue (tertiary):** a link set as a label: Condensed 700, 0.9375 rem, capitals, 2 px underline at 0.3 em, a small chevron, 44 px high. Takes the text colour of its ground.
- **Tool:** small bench control (reset, remove, return): label type, 1.5 px border in the current colour, 8 px corners, 36 px high. Hover inverts to the opposite of its ground.

### Tags
- **Style:** a small solid rectangle (2 px corners) with tag type in the opposite colour: white with black text on black ground, black with white or orange text on white, orange with black text on the strip. Tags name things (example data, today's date, a draft guide). The tape band on a reading (the percentage used, from 80 %) is tilted 1.5 degrees and the "PRIMER" tag on the invoice sample 2 degrees, as if stuck on by hand; nothing else is rotated.

### Cards / Containers
There are no cards. There are three surfaces:
- **Window:** white, black text, 12 px corners, padding 16 to 32 px. Holds running copy, forms, lists and the invoice sample. Small windows (8 px corners, 12 by 14 px padding) hold a single note or a question.
- **Orange field:** flat grained orange, black text, 2 px corners or bleeding to the edge. Holds an action, a result, a comparison table or a title. It ends where its content ends.
- **Splice:** a heading on a piece of film: an orange field with a row of black perforations along its top and bottom edges and fitted display type.
Inside a window, groups are separated by a 2 px black rule and rows by a hairline; rows are a ledger (a label column on the left, text on the right), not tiles. Lists use a small tape band or a pin as the bullet.

### Inputs / Fields
- **Style:** white, 2 px black border, 6 px corners, 44 to 46 px high. Amounts are typed in Extra Condensed 700 at 1.25 rem with tabular figures; text, dates and selects in the body or label face at 1 rem. The label sits above in label type.
- **Focus:** the 3 px black outline at 3 px offset; the caret is black.
- **Invalid:** the border becomes dashed and the message appears below in weight 600 to 650, with a notch bullet in a list of errors. A failed send is underlined with a wavy line. No red.
- **Disabled:** dotted border and soft ink.
- **Checkbox:** 22 px square, 2 px black border, 6 px corners; checked is solid black with a white tick.
- **Disclosure:** a small window whose summary is Condensed 700 with a chevron that turns over in 200 ms.

### Navigation
- **Head:** the "pp." monogram in a 44 px white window, then links in label type (Condensed 700, 0.06 em, capitals), each preceded by a 2 px by 16 px orange frame line. Hover turns the link orange. The current page carries the folded flag above it. Height 56, 60 and 64 px at the three widths. A band of orange perforations (the leader) runs above the head and above the footer.
- **Footer:** on black; brand, support address, legal links and notes placed on the cells, in body and label type with soft ink for notes.
- **Read pages:** a white reading window of 14 cells with a sticky orange side field of 8 cells that holds the contents, related pages and the action. The current entry is underlined 3 px.

### The strip (signature)
Orange grained film across the full width, with four black perforations per frame along both edges. Each frame is a black window (2 px corners) that prints its month above in edge print, its total in white numerals, and its invoices as marks stacked below. The year is printed in the upper edge of each January. An orange three-sided span under the film marks the current calendar year.
- **Bracket:** a white gate over twelve frames (the 365-day period): a white bar on top with its name, its dates, two step buttons and a grip, and two white posts with a black edge. It is dragged by its bar, stepped by keyboard and by its buttons, and reports its period as text.
- **Readings:** one per limit: a 2 px white rule, the name with the limit in orange label type, the amount used, then the amount left as the large figure with its period below in soft ink. From 80 % a tape band with the percentage sits across the top rule; over 100 % the rule turns orange and its corner is punched.
- **Drafts:** pieces of orange film with their own perforations and a white window for the amount, hung by pins from a white rod below the strip. Dragging one onto a frame, or pressing Enter on it, issues it.
- **Editing:** an editable frame shows an inner ring under the pointer; the mark in focus is ringed white and the frame's total becomes that invoice's amount, underlined; the editor is a small white window attached under the frame.
- **Compact form:** the same strip at one fixed, lower height with the two readings as one line of small type above it. Same marks, same bracket, same behaviour.

### Marks
Drawn once (`src/components/site/Marks.tsx`), stroke weight 2 units, always accompanied by their name in text or in an accessible name.
- **Tape band** (solid orange strip): an issued invoice, payment awaited. Also the bullet of a feature list.
- **Grease-pencil cross** (hand-drawn black X on the band): paid.
- **Edge notch** (bite out of the band's left end): an invoice to a foreign company, which does not count toward the 8.000.000 limit.
- **Pin** (white round head on a short stem): a draft, set aside; also an item that is planned and not yet there.
- **Folded flag** (orange, corner turned down): you are here. Today on the strip, where the bracket was left, and the current page in the head.
- **Punched corner** (top right corner cut off): not available. A future month, a limit that has been exceeded, a page that does not exist.
- **Chevron, arrow, return:** direction only (step, go, put back). They carry no status.

### Motion
- **Scrub and settle.** The bracket follows the pointer, keeps its velocity on release, and settles on the nearest frame edge with a slightly under-damped spring (one small overshoot, then exact rest). The readings update while it moves.
- **Swing once and damp.** A hung item swings from its pin and comes to rest (about 1.15 s, amplitude falling from 8 degrees to nothing). A new mark drops onto its frame with a small tilt and settles (about 0.5 s).
- **State changes are quick and plain.** Colour swaps in 120 to 140 ms ease-out; small transforms in 160 to 200 ms on `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- **Nothing fades in.** No entrance animation on load or on scroll, no opacity transitions, no parallax.
- **Reduced motion.** The bracket moves stop by stop while dragged and does not glide after release; all animations and transitions are cut to nothing.

## Do's and Don'ts

### Do:
- **Do** build every surface from the three inks: black ground with light grain, orange film and fields with dark grain, white windows.
- **Do** place blocks on frame cells (12, or 24 from 1100 px), with text on black one cell in, and let a block's rank come from how many cells it spans.
- **Do** fit display type to its container with the server-side width from `src/lib/fit.ts` and a `--fit-max` cap, and keep section headings below the largest numerals on the screen.
- **Do** set every amount in Extra Condensed tabular lining figures with full stops between thousands.
- **Do** show state with a mark from the vocabulary (tape band, cross, notch, pin, flag, punched corner) or a line style (dashed for invalid, dotted for disabled), and put its name in text beside it or in its accessible name.
- **Do** keep the plate (solid black on orange) for the single most important action on a screen, and use the outline, the cue or the tool for everything else.
- **Do** keep running text in a white window or on black, at 35 em or 44 to 66 ch.
- **Do** give every interactive element the 3 px outline focus in the opposite of its ground, and targets of 44 px or more for links and inputs.
- **Do** make movement physical: follow the pointer, settle on a frame edge, swing once and stop; and give each movement a stepped equivalent for keyboard and reduced motion.
- **Do** label invented figures as examples wherever they are shown.

### Don't:
- **Don't** add a hue. No red for errors, green for paid, grey for disabled, blue for links.
- **Don't** use orange as a gradient, a glow, a tint or a transparent overlay, and don't put white text on orange or orange text on white.
- **Don't** use drop shadows, blur, glass or layered tints to show depth; use a hard ring or an overlap.
- **Don't** build card grids or tiles; use a window with ruled ledger rows, or a list on pins or tape.
- **Don't** centre a section or repeat the same placement in neighbouring sections.
- **Don't** fade or slide content in on scroll or on load.
- **Don't** put black text directly on the black ground; the outline action turns white there.
- **Don't** set text smaller than 0.6875 rem (11 px), and keep that size for edge print and tags.
- **Don't** use a mark for a second meaning: the cross means paid, not "close"; the flag means "you are here", not "new".
- **Don't** carry the marketing site's example strip, its "PRIMER" tags or its headline-sized limit numerals into working screens.
