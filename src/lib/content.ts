import { cache } from "react";
import configPromise from "@payload-config";
import type { Payload, SanitizedConfig } from "payload";

import { calculator as calculatorFile } from "@/content/calculator";
import { faq as faqFile } from "@/content/faq";
import { guides as guidesFile } from "@/content/guides";
import { legalPages as legalFile } from "@/content/legal";
import { landing as landingFile } from "@/content/landing";
import { pricing as pricingFile } from "@/content/pricing";
import { site as siteFile } from "@/content/site";
import type {
  CalculatorContent,
  ComparisonRow,
  FaqContent,
  GuideMeta,
  LandingContent,
  LandingSection,
  LegalPageMeta,
  LegalSlug,
  Plan,
  PricingContent,
  QuestionAnswer,
  SiteContent,
  Source,
  TitledText,
} from "@/content/types";
import { isCalendarDate, toCalendarDate } from "@/lib/dates";
import { formatAmount } from "@/lib/money";
import { markdownToRichText, readContentFile, type RichTextState } from "@/lib/markdown";
import { getPayloadClient } from "@/lib/payload";

// Content for the pages. The files in src/content are the source of truth; the CMS holds an
// editable copy. Every reader takes the CMS value where it is filled in and the file's value where
// it is empty, and uses the files alone when the database cannot be read (not configured,
// unreachable, or its schema not migrated yet). Nothing here writes to the CMS.

export const revalidate = 43200;

type Doc = Record<string, unknown>;

// ---------------------------------------------------------------------------------------------
// Reading the CMS without ever failing the page

let payloadUnavailableUntil = 0;
const warned = new Set<string>();

const warnOnce = (key: string, message: string) => {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
};

const errorMessage = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).slice(0, 200);

/** Runs a CMS read; returns null (and the page uses the content files) when it fails. */
async function readCms<T>(label: string, read: (payload: Payload) => Promise<T>): Promise<T | null> {
  if (Date.now() < payloadUnavailableUntil) return null;

  let payload: Payload;
  try {
    payload = await getPayloadClient();
  } catch (error) {
    // Do not retry the connection on every read for a while: each attempt can take seconds.
    payloadUnavailableUntil = Date.now() + 30_000;
    warnOnce("init", `CMS unavailable, using src/content: ${errorMessage(error)}`);
    return null;
  }

  try {
    return await read(payload);
  } catch (error) {
    warnOnce(`read:${label}`, `CMS read "${label}" failed, using src/content: ${errorMessage(error)}`);
    return null;
  }
}

const findGlobal = (slug: string) =>
  readCms(`global ${slug}`, (payload) =>
    payload.findGlobal({ slug: slug as never, depth: 1 }) as Promise<Doc>,
  );

// ---------------------------------------------------------------------------------------------
// Field-level fallbacks

const text = (value: unknown, fallback: string): string =>
  typeof value === "string" && value.trim() !== "" ? value : fallback;

const rows = (value: unknown): Doc[] =>
  Array.isArray(value) ? value.filter((row): row is Doc => Boolean(row) && typeof row === "object") : [];

const list = <T>(value: unknown, map: (row: Doc) => T | null, fallback: T[]): T[] => {
  const mapped = rows(value)
    .map(map)
    .filter((item): item is T => item !== null);
  return mapped.length > 0 ? mapped : fallback;
};

const titledText = (row: Doc): TitledText | null => {
  const title = text(row.title, "");
  const body = text(row.body, "");
  return title && body ? { title, body } : null;
};

const questionAnswer = (row: Doc): QuestionAnswer | null => {
  const question = text(row.question, "");
  const answer = text(row.answer, "");
  return question && answer ? { question, answer } : null;
};

export { paragraphs } from "@/lib/text";

// ---------------------------------------------------------------------------------------------
// Site settings

export type Site = SiteContent & { ogImageUrl: string | null };

export const getSite = cache(async (): Promise<Site> => {
  const cms = await findGlobal("site-settings");
  const operator = (cms?.operator ?? {}) as Doc;
  const ogImage = cms?.ogImage as { url?: unknown } | null | undefined;

  return {
    siteName: text(cms?.siteName, siteFile.siteName),
    appUrl: text(cms?.appUrl, siteFile.appUrl).replace(/\/$/, ""),
    contactEmail: text(cms?.contactEmail, siteFile.contactEmail),
    contactPhone: text(cms?.contactPhone, siteFile.contactPhone),
    metaTitle: text(cms?.metaTitle, siteFile.metaTitle),
    metaDescription: text(cms?.metaDescription, siteFile.metaDescription),
    operator: {
      legalName: text(operator.legalName, siteFile.operator.legalName),
      pib: text(operator.pib, siteFile.operator.pib),
      registrationNumber: text(operator.registrationNumber, siteFile.operator.registrationNumber),
      address: text(operator.address, siteFile.operator.address),
    },
    paymentsLine: text(cms?.paymentsLine, siteFile.paymentsLine),
    contentNote: text(cms?.contentNote, siteFile.contentNote),
    copyrightHolder: text(cms?.copyrightHolder, siteFile.copyrightHolder),
    ogImageUrl: ogImage && typeof ogImage.url === "string" ? ogImage.url : null,
  };
});

/** Links into the app. Kept in code (not in the CMS) so they always point at real routes. */
export const appLinks = (site: Pick<SiteContent, "appUrl">) => ({
  signUp: `${site.appUrl}/sign-up`,
  signIn: `${site.appUrl}/sign-in`,
});

// ---------------------------------------------------------------------------------------------
// Landing

const mergeSection = (cms: Doc | undefined, file: LandingSection | undefined, key: string): LandingSection => ({
  key,
  title: text(cms?.title, file?.title ?? ""),
  body: text(cms?.body, file?.body ?? ""),
  items: list(
    cms?.items,
    (row) => {
      const title = text(row.title, "");
      return title ? { title, text: text(row.text, "") } : null;
    },
    file?.items ?? [],
  ),
  linkLabel: text(cms?.linkLabel, file?.linkLabel ?? ""),
  linkHref: text(cms?.linkHref, file?.linkHref ?? ""),
});

export const getLanding = cache(async (): Promise<LandingContent> => {
  const cms = await findGlobal("landing");
  const cmsSections = rows(cms?.sections).filter((row) => text(row.key, "") !== "");
  const fileByKey = new Map(landingFile.sections.map((section) => [section.key, section]));

  // The CMS decides the order of the sections it has; sections that exist only in the repository
  // copy (added after the CMS was seeded) follow in their file order.
  const cmsKeys = new Set(cmsSections.map((row) => String(row.key)));
  const sections = [
    ...cmsSections.map((row) => mergeSection(row, fileByKey.get(String(row.key)), String(row.key))),
    ...landingFile.sections.filter((section) => !cmsKeys.has(section.key)),
  ];

  return {
    hook: text(cms?.hook, landingFile.hook),
    supportingLine: text(cms?.supportingLine, landingFile.supportingLine),
    primaryActionLabel: text(cms?.primaryActionLabel, landingFile.primaryActionLabel),
    primaryActionNote: text(cms?.primaryActionNote, landingFile.primaryActionNote),
    secondaryActionLabel: text(cms?.secondaryActionLabel, landingFile.secondaryActionLabel),
    signInLabel: text(cms?.signInLabel, landingFile.signInLabel),
    shareTitle: text(cms?.shareTitle, landingFile.shareTitle),
    shareDescription: text(cms?.shareDescription, landingFile.shareDescription),
    sections,
  };
});

/** The landing section with this key, or an empty one, so a page never breaks on a missing key. */
export const sectionByKey = (landing: LandingContent, key: string): LandingSection =>
  landing.sections.find((section) => section.key === key) ?? {
    key,
    title: "",
    body: "",
    items: [],
    linkLabel: "",
    linkHref: "",
  };

// ---------------------------------------------------------------------------------------------
// Pricing

const PRICE_PERIODS = new Set(["month", "year", "forever"]);
const CURRENCIES = new Set(["EUR", "RSD"]);

const mergePlan = (cms: Doc, file: Plan | undefined): Plan | null => {
  const key = cms.key === "free" || cms.key === "pro" ? cms.key : null;
  if (!key) return null;
  return {
    key,
    name: text(cms.name, file?.name ?? ""),
    subtitle: text(cms.subtitle, file?.subtitle ?? ""),
    description: text(cms.description, file?.description ?? ""),
    prices: list(
      cms.prices,
      (row) =>
        typeof row.amount === "number" && PRICE_PERIODS.has(String(row.period))
          ? {
              amount: row.amount,
              currency: (CURRENCIES.has(String(row.currency)) ? row.currency : "EUR") as "EUR" | "RSD",
              period: row.period as Plan["prices"][number]["period"],
              note: text(row.note, ""),
            }
          : null,
      file?.prices ?? [],
    ),
    features: list(cms.features, (row) => text(row.text, "") || null, file?.features ?? []),
    actionLabel: text(cms.actionLabel, file?.actionLabel ?? ""),
  };
};

export const getPricing = cache(async (): Promise<PricingContent> => {
  const cms = await findGlobal("pricing");
  const fileByKey = new Map(pricingFile.plans.map((plan) => [plan.key, plan]));

  return {
    metaTitle: text(cms?.metaTitle, pricingFile.metaTitle),
    metaDescription: text(cms?.metaDescription, pricingFile.metaDescription),
    heading: text(cms?.heading, pricingFile.heading),
    intro: text(cms?.intro, pricingFile.intro),
    plans: list(cms?.plans, (row) => mergePlan(row, fileByKey.get(row.key as Plan["key"])), pricingFile.plans),
    comparison: list(
      cms?.comparison,
      (row): ComparisonRow | null => {
        const label = text(row.label, "");
        return label ? { label, free: text(row.free, ""), pro: text(row.pro, "") } : null;
      },
      pricingFile.comparison,
    ),
    footnote: text(cms?.footnote, pricingFile.footnote),
    explanation: list(cms?.explanation, titledText, pricingFile.explanation),
    questions: list(cms?.questions, questionAnswer, pricingFile.questions),
  };
});

const PERIOD_LABELS: Record<Plan["prices"][number]["period"], string> = {
  month: "mesečno",
  year: "godišnje",
  forever: "bez roka trajanja",
};

/** Whether a path on this site may be linked: a guide only while it is listed (published, or drafts shown). */
export async function linkablePath(href: string): Promise<boolean> {
  if (!href.startsWith("/")) return false;
  const match = /^\/vodici\/([a-z0-9-]+)\/?$/.exec(href);
  if (!match) return true;
  return (await listGuides()).some((guide) => guide.slug === match[1]);
}

/** "3 €", "29 €", "0 €" */
export const formatPrice = (line: Plan["prices"][number]) =>
  line.currency === "EUR" ? `${formatAmount(line.amount)} €` : `${formatAmount(line.amount)} RSD`;

/** "mesečno", "godišnje", "bez roka trajanja" */
export const formatPeriod = (line: Plan["prices"][number]) => PERIOD_LABELS[line.period];

// ---------------------------------------------------------------------------------------------
// FAQ and calculator

export const getFaq = cache(async (): Promise<FaqContent> => {
  const cms = await findGlobal("faq");
  return {
    heading: text(cms?.heading, faqFile.heading),
    items: list(cms?.items, questionAnswer, faqFile.items),
  };
});

export const getCalculator = cache(async (): Promise<CalculatorContent> => {
  const cms = await findGlobal("calculator");
  const labels = (cms?.labels ?? {}) as Doc;
  const fileLabels = calculatorFile.labels;

  return {
    metaTitle: text(cms?.metaTitle, calculatorFile.metaTitle),
    metaDescription: text(cms?.metaDescription, calculatorFile.metaDescription),
    heading: text(cms?.heading, calculatorFile.heading),
    intro: text(cms?.intro, calculatorFile.intro),
    limitations: text(cms?.limitations, calculatorFile.limitations),
    storageNote: text(cms?.storageNote, calculatorFile.storageNote),
    methodTitle: text(cms?.methodTitle, calculatorFile.methodTitle),
    explanation: list(cms?.explanation, titledText, calculatorFile.explanation),
    labels: {
      entryDate: text(labels.entryDate, fileLabels.entryDate),
      entryAmount: text(labels.entryAmount, fileLabels.entryAmount),
      addEntry: text(labels.addEntry, fileLabels.addEntry),
      calculate: text(labels.calculate, fileLabels.calculate),
      calendarYearTotal: text(labels.calendarYearTotal, fileLabels.calendarYearTotal),
      rollingTotal: text(labels.rollingTotal, fileLabels.rollingTotal),
      remaining: text(labels.remaining, fileLabels.remaining),
    },
    noscript: text(cms?.noscript, calculatorFile.noscript),
    disclaimer: text(cms?.disclaimer, calculatorFile.disclaimer),
    ctaLine: text(cms?.ctaLine, calculatorFile.ctaLine),
  };
});

// ---------------------------------------------------------------------------------------------
// Rich text from the repository's Markdown files

const fileRichText = new Map<string, Promise<RichTextState>>();

/** A Markdown file under src/content as rich text; converted once per server process. */
const richTextFromFile = (relativePath: string): Promise<RichTextState> => {
  let pending = fileRichText.get(relativePath);
  if (!pending) {
    pending = (async () =>
      markdownToRichText(
        await readContentFile(relativePath),
        (await configPromise) as unknown as SanitizedConfig,
      ))();
    pending.catch(() => fileRichText.delete(relativePath));
    fileRichText.set(relativePath, pending);
  }
  return pending;
};

const hasRichText = (value: unknown): value is RichTextState => {
  const root = (value as { root?: { children?: unknown[] } } | null)?.root;
  return Array.isArray(root?.children) && root.children.length > 0;
};

const calendarDateOf = (value: unknown, fallback: string) => {
  if (isCalendarDate(value)) return value;
  if (typeof value === "string" && value) {
    try {
      return toCalendarDate(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
};

// ---------------------------------------------------------------------------------------------
// Guides

/** Unpublished guides are visible in development (and with SHOW_DRAFTS=1), never on the live site. */
export const showDrafts = () =>
  process.env.NODE_ENV !== "production" || process.env.SHOW_DRAFTS === "1";

export type Guide = GuideMeta & { body: RichTextState };

const sourcesOf = (value: unknown, fallback: Source[]): Source[] =>
  list(
    value,
    (row) => {
      const title = text(row.title, "");
      const url = text(row.url, "");
      return title && /^https?:\/\//.test(url) ? { title, url } : null;
    },
    fallback,
  );

const guideMetaFromCms = (doc: Doc, file: GuideMeta | undefined): GuideMeta => ({
  slug: String(doc.slug),
  title: text(doc.title, file?.title ?? String(doc.slug)),
  summary: text(doc.summary, file?.summary ?? ""),
  lastModified: calendarDateOf(doc.lastModified, file?.lastModified ?? toCalendarDate(new Date())),
  published: doc.published === true,
  sources: sourcesOf(doc.sources, file?.sources ?? []),
});

const cmsGuides = cache(async () =>
  readCms("guides", async (payload) => {
    const result = await payload.find({
      collection: "guides" as never,
      limit: 200,
      depth: 0,
      pagination: false,
    });
    return result.docs as unknown as Doc[];
  }),
);

/**
 * Guides that may be shown, sorted by title. A guide in the CMS replaces the repository copy with
 * the same slug (also when the CMS copy is unpublished); repository guides the CMS does not have
 * are shown from the files.
 */
export const listGuides = cache(async (): Promise<GuideMeta[]> => {
  const docs = (await cmsGuides()) ?? [];
  const fileBySlug = new Map(guidesFile.map((guide) => [guide.slug, guide]));
  const cmsSlugs = new Set(docs.map((doc) => String(doc.slug)));

  const all = [
    ...docs.map((doc) => guideMetaFromCms(doc, fileBySlug.get(String(doc.slug)))),
    ...guidesFile.filter((guide) => !cmsSlugs.has(guide.slug)),
  ];
  return all
    .filter((guide) => guide.published || showDrafts())
    .sort((a, b) => a.title.localeCompare(b.title, "sr-Latn"));
});

export const getGuide = cache(async (slug: string): Promise<Guide | null> => {
  const meta = (await listGuides()).find((guide) => guide.slug === slug);
  if (!meta) return null;

  const doc = ((await cmsGuides()) ?? []).find((entry) => String(entry.slug) === slug);
  if (doc && hasRichText(doc.body)) return { ...meta, body: doc.body };

  const file = guidesFile.find((guide) => guide.slug === slug);
  if (!file) return { ...meta, body: emptyRichText };
  return { ...meta, body: await richTextFromFile(`guides/${slug}.md`) };
});

// ---------------------------------------------------------------------------------------------
// Legal pages

export type LegalPage = LegalPageMeta & { body: RichTextState };

export const getLegalPage = cache(async (slug: LegalSlug): Promise<LegalPage> => {
  const file = legalFile[slug];
  const doc = await readCms(`legal-pages ${slug}`, async (payload) => {
    const result = await payload.find({
      collection: "legal-pages" as never,
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    });
    return (result.docs[0] as unknown as Doc | undefined) ?? null;
  });

  return {
    slug,
    title: text(doc?.title, file.title),
    description: text(doc?.description, file.description),
    lastModified: calendarDateOf(doc?.lastModified, file.lastModified),
    body: doc && hasRichText(doc.content) ? doc.content : await richTextFromFile(`legal/${slug}.md`),
  };
});

// ---------------------------------------------------------------------------------------------

export const emptyRichText = {
  root: {
    type: "root",
    format: "",
    indent: 0,
    version: 1,
    direction: null,
    children: [],
  },
} as unknown as RichTextState;
