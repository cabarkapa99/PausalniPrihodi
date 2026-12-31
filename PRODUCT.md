# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Lump-sum taxed entrepreneurs in Serbia ("paušalci"): mostly one-person businesses such as developers, designers, consultants and craftspeople, many of them invoicing foreign clients in EUR or USD. They are not accountants. They issue a handful of invoices a month, pay a fixed monthly tax, and carry one standing worry: staying under the income limits that would end their lump-sum status. They arrive from a search ("limit za paušalce", "KPO knjiga", "faktura paušalac") or a recommendation, usually on a phone or a laptop between jobs, comparing this with a spreadsheet, a Word template or another invoicing tool.

## Product Purpose

Paušalni Prihodi is an invoicing app that keeps the lump-sum limits in view. A user issues domestic and foreign invoices, and each invoice is counted against the limits it falls under: 6,000,000 RSD of total income in a calendar year (every invoice, foreign ones converted to dinars), and 8,000,000 RSD of domestic turnover in any 365 consecutive days (the VAT threshold; invoices to foreign companies do not count). Success for the website: a visitor understands in one screen what the app does for them and creates a free account at app.pausalni-prihodi.com.

## Positioning

The invoice and the limit are one thing here: issuing an invoice moves the limit readings it belongs to, so the user always knows how much more they may invoice. Built only for paušalci, in Serbian, with the paperwork they actually owe (KPO book, IPS QR for payment, optional SEF XML).

## Operating Context

- The website (pausalni-prihodi.com, this repo) is separate from the app (app.pausalni-prihodi.com, repo `uwitbg/pausalni-prihodi`). All sign-up and sign-in links go to the app (`/sign-up`, `/sign-in`).
- Content is managed in Payload CMS embedded in this Next.js app; the site is Serbian (Latin script).
- The user's real-world artefacts: invoices (fakture), the KPO book (knjiga o ostvarenom prometu), payment slips and IPS QR codes, the monthly tax and contributions, the tax authority's decision (rešenje), exchange rates of the National Bank of Serbia.

## Capabilities and Constraints

Confirmed in the app's code (December 2026):

- Domestic invoices in RSD and foreign invoices in EUR or USD; three PDF designs; logo and branding; custom numbering format.
- Tracking of both limits (6M calendar year for all income; 8M rolling 365 days for domestic turnover), with paid, sent and draft amounts shown separately; manual income entries. Decided 23 December 2026 and being built: issued invoices (sent and paid together) count as used, by issue date, and each invoice carries a flag for whether it counts toward the 8M threshold. The KPO book export stays dated by payment.
- KPO book export (PDF and CSV), IPS QR code on dinar invoices, sending an invoice by email with the PDF attached, scheduled sending.
- Clients directory. Serbian and English interface.
- Free plan ("Starter" in the app): unlimited invoices, limits, clients, KPO, IPS QR; PDFs carry a watermark.
- Pro plan: 3 EUR a month or 29 EUR a year, paid by card through Paddle (merchant of record). Adds recurring invoices, SEF XML export, the partner API, PDFs without watermark.
- SEF (the state e-invoice system) is optional for this audience: it is mandatory only for VAT payers and for invoicing the public sector. The app exports SEF XML; it does not send to SEF.

Not in the app today, so the site must not claim them: automatic payment reminders to clients, expense tracking, a warning when a limit is near, automatic National Bank exchange rate, live chat, partial payments, reports per client, company lookup by PIB, direct sending to SEF.

Planned (may be described only as planned): payments and partial payments, per-client figures with the 70% independence-test warning, guided invoice creation, payment reminders, sending to SEF, an MCP server for Claude.

Site scope decided by the owner (23 December 2026): landing page, pricing page, a free limit calculator (6M and 8M), and four to six Serbian guides (limits, KPO book, independence test, SEF for paušalci, what an invoice must contain), plus the legal pages. Serbian only.

## Brand Commitments

- Name: "Paušalni Prihodi". The "pp." monogram (`src/assets/logos/logo.png`) stays.
- Everything else about the look (colours, typefaces, layout) is open and to be replaced.
- Operator: UWIT DOO. Legal pages: terms, privacy, cookies, refund (refund windows 30 days first payment, 14 days renewals).

## Evidence on Hand

- No user count and no testimonials may be shown (owner's decision, 23 December 2026). The six testimonials and the "1,000+" figure on the old site are removed. Real quotes may be added later when the owner supplies them.
- Proof is the product itself: real screens of the app and the working limit calculator.
- No product screenshots exist in this repo. Screens must be captured from a demo account with invented data, never from a real user's account. Invented sample data (client names, amounts) must look like samples.
- The two videos in `public/videos/` show the old income tracker and are not to be used.

## Product Principles

1. Only true claims: every feature, number and legal statement on the site matches the app and the law on the day it is published.
2. Show, do not assert: the limit mechanism is demonstrated, not described.
3. Serbian first: the visitor's own terms (paušalac, faktura, KPO, limit), correct diacritics, no translated SaaS phrases.
4. The free plan is a real product, not bait; Pro is presented plainly with its price.
5. Calm about taxes: the site reduces the visitor's worry about the limits; it never uses fear to sell.

## Accessibility & Inclusion

WCAG 2.1 AA: contrast, keyboard access, visible focus, reduced motion respected, content readable without JavaScript.
