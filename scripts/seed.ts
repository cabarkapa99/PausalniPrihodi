// Copies the repository's content (src/content) into the CMS, but only where the CMS has nothing:
// a global that has never been saved, a legal page or guide whose slug does not exist yet. It never
// overwrites what an editor saved, unless asked to with --force <name>.
//
//   scripts/dev-local.sh npm run seed                         fill what is empty (local database)
//   scripts/dev-local.sh npm run seed -- --dry-run            only print what it would do
//   scripts/dev-local.sh npm run seed -- --force landing      replace one item with the repository copy
//
// Names for --force (repeatable): site-settings, landing, pricing, faq, calculator,
// legal (all four), legal/<slug>, guides (all), guides/<slug>.
//
// It reads no .env file: DATABASE_URL and PAYLOAD_SECRET must be set in the environment of the
// command. A database that is not on this machine is refused unless the command names its host with
// --remote <host> (see docs/DEPLOY.md); Payload then runs in production mode, so it never pushes
// schema changes into that database.
//
// The first admin account is created only when the database has no users at all, from
// SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD.

import type { Payload, SanitizedConfig } from "payload";

import { calculator } from "../src/content/calculator.ts";
import { faq } from "../src/content/faq.ts";
import { guides } from "../src/content/guides/index.ts";
import { legalPages, legalSlugs } from "../src/content/legal/index.ts";
import { landing } from "../src/content/landing.ts";
import { pricing } from "../src/content/pricing.ts";
import { site } from "../src/content/site.ts";
import { databaseHost, isLocalDatabaseHost } from "../src/lib/db-guard.ts";

type Args = { dryRun: boolean; force: Set<string>; remote: string | null };

const GLOBAL_NAMES = ["site-settings", "landing", "pricing", "faq", "calculator"] as const;
type GlobalName = (typeof GLOBAL_NAMES)[number];

function parseArgs(argv: string[]): Args {
  const args: Args = { dryRun: false, force: new Set(), remote: null };
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--force") {
      const name = argv[++index];
      if (!name) fail("--force needs a name, e.g. --force landing");
      args.force.add(name);
    } else if (arg === "--remote") {
      const host = argv[++index];
      if (!host) fail("--remote needs the database host, e.g. --remote ep-example.eu-central-1.aws.neon.tech");
      args.remote = host.toLowerCase();
    } else if (arg === "--help" || arg === "-h") {
      console.log("See the comment at the top of scripts/seed.ts.");
      process.exit(0);
    } else fail(`Unknown argument: ${arg}`);
  }

  const known = new Set<string>([
    ...GLOBAL_NAMES,
    "legal",
    "guides",
    ...legalSlugs.map((slug) => `legal/${slug}`),
    ...guides.map((guide) => `guides/${guide.slug}`),
  ]);
  for (const name of args.force) if (!known.has(name)) fail(`--force ${name}: unknown name. Known: ${[...known].join(", ")}`);
  return args;
}

function fail(message: string): never {
  console.error(`seed: ${message}`);
  process.exit(1);
}

const forced = (args: Args, name: string) =>
  args.force.has(name) || (name.includes("/") && args.force.has(name.split("/")[0]));

// ---------------------------------------------------------------------------------------------

const args = parseArgs(process.argv.slice(2));

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) fail("DATABASE_URL is not set. Run it as `scripts/dev-local.sh npm run seed`.");
if (!process.env.PAYLOAD_SECRET) fail("PAYLOAD_SECRET is not set.");

const host = databaseHost(databaseUrl);
if (isLocalDatabaseHost(host)) {
  if (args.remote) fail(`--remote ${args.remote} given, but DATABASE_URL points at this machine (${host}).`);
} else {
  if (!args.remote) {
    fail(
      `DATABASE_URL points at ${host ?? "an unreadable host"}, not at this machine. ` +
        "To seed that database on purpose, repeat its host: --remote <host> (see docs/DEPLOY.md).",
    );
  }
  if (args.remote !== host) fail(`--remote ${args.remote} does not match the database host ${host}.`);
  // Production mode: Payload does not push schema changes into a remote database.
  Object.assign(process.env, { NODE_ENV: "production" });
}

console.log(
  `seed: ${args.dryRun ? "dry run against" : "writing to"} ${host} ` +
    `(${process.env.NODE_ENV === "production" ? "production" : "development"} mode)` +
    (args.force.size ? `, forcing: ${[...args.force].join(", ")}` : ""),
);

// Loaded only now, after NODE_ENV is settled.
const { getPayload } = await import("payload");
const { default: configPromise } = await import("../src/payload.config.ts");
const { markdownToRichText, readContentFile } = await import("../src/lib/markdown.ts");
const { calendarDateToTimestamp } = await import("../src/lib/dates.ts");

const config = (await configPromise) as SanitizedConfig;
const payload: Payload = await getPayload({ config });
const context = { skipRevalidate: true };
const richText = async (file: string) => markdownToRichText(await readContentFile(file), config);

// ---------------------------------------------------------------------------------------------
// Repository copy, in the CMS's shape

const globalData: Record<GlobalName, () => Record<string, unknown>> = {
  "site-settings": () => ({
    siteName: site.siteName,
    appUrl: site.appUrl,
    contactEmail: site.contactEmail,
    contactPhone: site.contactPhone,
    metaTitle: site.metaTitle,
    metaDescription: site.metaDescription,
    operator: { ...site.operator },
    paymentsLine: site.paymentsLine,
    contentNote: site.contentNote,
    copyrightHolder: site.copyrightHolder,
  }),
  landing: () => ({
    hook: landing.hook,
    supportingLine: landing.supportingLine,
    primaryActionLabel: landing.primaryActionLabel,
    primaryActionNote: landing.primaryActionNote,
    secondaryActionLabel: landing.secondaryActionLabel,
    signInLabel: landing.signInLabel,
    shareTitle: landing.shareTitle,
    shareDescription: landing.shareDescription,
    sections: landing.sections.map((section) => ({
      key: section.key,
      title: section.title,
      body: section.body,
      items: section.items.map((item) => ({ title: item.title, text: item.text })),
      linkLabel: section.linkLabel,
      linkHref: section.linkHref,
    })),
  }),
  pricing: () => ({
    metaTitle: pricing.metaTitle,
    metaDescription: pricing.metaDescription,
    heading: pricing.heading,
    intro: pricing.intro,
    plans: pricing.plans.map((plan) => ({
      key: plan.key,
      name: plan.name,
      subtitle: plan.subtitle,
      description: plan.description,
      prices: plan.prices.map((line) => ({ ...line })),
      features: plan.features.map((text) => ({ text })),
      actionLabel: plan.actionLabel,
    })),
    comparison: pricing.comparison.map((row) => ({ ...row })),
    footnote: pricing.footnote,
    explanation: pricing.explanation.map((block) => ({ ...block })),
    questions: pricing.questions.map((item) => ({ ...item })),
  }),
  faq: () => ({
    heading: faq.heading,
    items: faq.items.map((item) => ({ ...item })),
  }),
  calculator: () => ({
    metaTitle: calculator.metaTitle,
    metaDescription: calculator.metaDescription,
    heading: calculator.heading,
    intro: calculator.intro,
    limitations: calculator.limitations,
    storageNote: calculator.storageNote,
    methodTitle: calculator.methodTitle,
    explanation: calculator.explanation.map((block) => ({ ...block })),
    labels: { ...calculator.labels },
    noscript: calculator.noscript,
    disclaimer: calculator.disclaimer,
    ctaLine: calculator.ctaLine,
  }),
};

// ---------------------------------------------------------------------------------------------

const summary: string[] = [];
const note = (line: string) => {
  summary.push(line);
  console.log(`  ${line}`);
};

async function seedAdmin() {
  const { totalDocs } = await payload.count({ collection: "users" });
  if (totalDocs > 0) return note(`users: ${totalDocs} account(s) exist, none created`);

  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    return note("users: none exist; set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first admin");
  }
  if (args.dryRun) return note(`users: would create the first admin ${email}`);
  await payload.create({ collection: "users", data: { email, password, role: "superadmin" } as never, context });
  note(`users: created the first admin ${email}`);
}

async function seedGlobal(name: GlobalName) {
  const existing = (await payload.findGlobal({ slug: name as never, depth: 0 })) as Record<string, unknown>;
  const saved = Boolean(existing?.createdAt || existing?.updatedAt);
  const force = forced(args, name);
  if (saved && !force) return note(`${name}: kept (already saved in the CMS)`);

  const verb = saved ? "replaced with the repository copy" : "filled from the repository";
  if (args.dryRun) return note(`${name}: would be ${verb}`);
  await payload.updateGlobal({ slug: name as never, data: globalData[name]() as never, context });
  note(`${name}: ${verb}`);
}

async function seedLegalPage(slug: (typeof legalSlugs)[number]) {
  const name = `legal/${slug}`;
  const meta = legalPages[slug];
  const { docs } = await payload.find({
    collection: "legal-pages",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  });
  const existing = docs[0];
  const force = forced(args, name);
  if (existing && !force) return note(`${name}: kept (exists in the CMS)`);

  const data = {
    slug,
    title: meta.title,
    description: meta.description,
    lastModified: calendarDateToTimestamp(meta.lastModified),
    content: await richText(`legal/${slug}.md`),
  };
  if (args.dryRun) return note(`${name}: would be ${existing ? "replaced" : "created"}`);
  if (existing) {
    await payload.update({ collection: "legal-pages", id: existing.id, data: data as never, context });
    note(`${name}: replaced with the repository copy`);
  } else {
    await payload.create({ collection: "legal-pages", data: data as never, context });
    note(`${name}: created`);
  }
}

async function seedGuide(guide: (typeof guides)[number]) {
  const name = `guides/${guide.slug}`;
  const { docs } = await payload.find({
    collection: "guides",
    where: { slug: { equals: guide.slug } },
    limit: 1,
    depth: 0,
  });
  const existing = docs[0];
  const force = forced(args, name);
  if (existing && !force) return note(`${name}: kept (exists in the CMS)`);

  const data = {
    title: guide.title,
    slug: guide.slug,
    summary: guide.summary,
    body: await richText(`guides/${guide.slug}.md`),
    sources: guide.sources.map((source) => ({ ...source })),
    lastModified: calendarDateToTimestamp(guide.lastModified),
    published: guide.published,
  };
  if (args.dryRun) return note(`${name}: would be ${existing ? "replaced" : "created"}`);
  if (existing) {
    await payload.update({ collection: "guides", id: existing.id, data: data as never, context });
    note(`${name}: replaced with the repository copy`);
  } else {
    await payload.create({ collection: "guides", data: data as never, context });
    note(`${name}: created`);
  }
}

let exitCode = 0;
try {
  await seedAdmin();
  for (const name of GLOBAL_NAMES) await seedGlobal(name);
  for (const slug of legalSlugs) await seedLegalPage(slug);
  for (const guide of guides) await seedGuide(guide);
  console.log(`seed: done (${summary.length} items checked). Pages pick the changes up on their next refresh.`);
} catch (error) {
  console.error("seed: failed", error);
  exitCode = 1;
} finally {
  await payload.destroy();
}
process.exit(exitCode);
