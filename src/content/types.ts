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
  /** Footer: who processes payments. */
  paymentsLine: string;
  /** Footer: the guides and the calculator are general information. */
  contentNote: string;
  /** Footer: "© {year} {copyrightHolder}". */
  copyrightHolder: string;
};

export type LandingItem = {
  title: string;
  /** Plain text, may be empty. */
  text: string;
};

export type LandingSection = {
  /**
   * Stable identifier the page uses to place the section ("faktura", "limiti", "kpo", ...).
   * Editors change the words, not the key.
   */
  key: string;
  title: string;
  /**
   * Plain text. Paragraphs are separated by an empty line. `[label](/path)` makes a link to a
   * page of this site.
   */
  body: string;
  items: LandingItem[];
  /** Optional link under the section, e.g. to a guide. Hidden while its guide is not published. */
  linkLabel: string;
  /** A path on this site ("/vodici/kpo-knjiga", "/cene"). */
  linkHref: string;
};

export type LandingContent = {
  /** The hook: the first line a visitor reads. Sentence case; the page sets it in capitals. */
  hook: string;
  /** One supporting sentence under the hook. */
  supportingLine: string;
  /** Label of the main action (links to the app's sign-up). */
  primaryActionLabel: string;
  /** Line under the main action ("Bez platne kartice."). */
  primaryActionNote: string;
  /** Label of the quiet second action (links to /kalkulator). */
  secondaryActionLabel: string;
  /** Label of the sign-in link (links to the app's sign-in). */
  signInLabel: string;
  /** Title and description when the home page is shared (Open Graph). */
  shareTitle: string;
  shareDescription: string;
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
  /** Small line under the name, e.g. "U aplikaciji: Starter". May be empty. */
  subtitle: string;
  description: string;
  prices: PriceLine[];
  features: string[];
  actionLabel: string;
};

/** One row of the free-versus-Pro comparison. */
export type ComparisonRow = { label: string; free: string; pro: string };

export type TitledText = {
  title: string;
  /** Plain text; paragraphs separated by an empty line; `[label](/path)` links. */
  body: string;
};

export type PricingContent = {
  metaTitle: string;
  metaDescription: string;
  heading: string;
  intro: string;
  plans: Plan[];
  comparison: ComparisonRow[];
  /** Note under the plans. */
  footnote: string;
  /** How paying, cancelling and refunds work. */
  explanation: TitledText[];
  questions: QuestionAnswer[];
};

export type FaqContent = {
  heading: string;
  items: QuestionAnswer[];
};

export type CalculatorContent = {
  metaTitle: string;
  metaDescription: string;
  heading: string;
  intro: string;
  /** What the calculator does not do, under the intro. */
  limitations: string;
  /** Where the entries are kept (shown when the calculator runs in the browser). */
  storageNote: string;
  /** Title of the method note. */
  methodTitle: string;
  /** The method note: blocks with a short lead-in title. */
  explanation: TitledText[];
  labels: {
    entryDate: string;
    entryAmount: string;
    addEntry: string;
    calculate: string;
    calendarYearTotal: string;
    rollingTotal: string;
    remaining: string;
  };
  /** Shown to visitors without JavaScript: the form is then calculated by the server. */
  noscript: string;
  disclaimer: string;
  /** Line above the sign-up action under the results. */
  ctaLine: string;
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
