// Shapes of the site's content. The files in src/content are the source of truth; the CMS holds an
// editable copy with the same field names (src/globals, src/collections). Pages read the CMS and fall
// back to these files field by field (src/lib/content.ts).

/** A calendar date, "YYYY-MM-DD", no time and no time zone. */
export type CalendarDate = string;

export type QuestionAnswer = {
  question: string;
  /** Plain text. Paragraphs are separated by an empty line. */
  answer: string;
};

export type OperatorIdentity = {
  /** Registered legal name, e.g. "UWIT DOO Beograd". Empty until the owner supplies it. */
  legalName: string;
  /** Poreski identifikacioni broj. */
  pib: string;
  /** Matični broj. */
  registrationNumber: string;
  /** Registered address, one line. */
  address: string;
};

export type SiteContent = {
  siteName: string;
  appUrl: string;
  contactEmail: string;
  contactPhone: string;
  /** Default <title> of the home page and of pages without their own. */
  metaTitle: string;
  metaDescription: string;
  operator: OperatorIdentity;
};

export type LandingItem = {
  title: string;
  /** Plain text, may be empty. */
  text: string;
};

export type LandingSection = {
  /**
   * Stable identifier the page uses to place the section ("limiti", "faktura", "funkcije", ...).
   * Editors change the words, not the key.
   */
  key: string;
  title: string;
  /** Plain text. Paragraphs are separated by an empty line. */
  body: string;
  items: LandingItem[];
};

export type LandingContent = {
  /** The hook: the first line a visitor reads. */
  hook: string;
  /** One supporting sentence under the hook. */
  supportingLine: string;
  /** Label of the main action (links to the app's sign-up). */
  primaryActionLabel: string;
  /** Label of the quiet second action (links to /kalkulator). */
  secondaryActionLabel: string;
  /** Label of the sign-in link (links to the app's sign-in). */
  signInLabel: string;
  sections: LandingSection[];
};

export type BillingPeriod = "month" | "year" | "forever";

export type PriceLine = {
  amount: number;
  currency: "EUR" | "RSD";
  period: BillingPeriod;
  /** Short remark shown with this price, e.g. "dva meseca gratis". May be empty. */
  note: string;
};

export type Plan = {
  key: "free" | "pro";
  name: string;
  description: string;
  prices: PriceLine[];
  features: string[];
  actionLabel: string;
};

export type PricingContent = {
  heading: string;
  intro: string;
  plans: Plan[];
  questions: QuestionAnswer[];
};

export type FaqContent = {
  heading: string;
  items: QuestionAnswer[];
};

export type CalculatorContent = {
  heading: string;
  intro: string;
  /** Explanatory blocks shown with the calculator. */
  explanation: { title: string; body: string }[];
  labels: {
    entryDate: string;
    entryAmount: string;
    addEntry: string;
    calculate: string;
    calendarYearTotal: string;
    rollingTotal: string;
    remaining: string;
  };
  /** Shown to visitors without JavaScript, where the form cannot calculate. */
  noscript: string;
  disclaimer: string;
};

export type Source = { title: string; url: string };

export type GuideMeta = {
  slug: string;
  title: string;
  summary: string;
  lastModified: CalendarDate;
  published: boolean;
  sources: Source[];
};

export type LegalSlug = "privacy" | "terms" | "cookies" | "refund";

export type LegalPageMeta = {
  slug: LegalSlug;
  title: string;
  /** Meta description: one or two sentences about what the page covers. */
  description: string;
  lastModified: CalendarDate;
};
