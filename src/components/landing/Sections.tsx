import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { inline, Paragraphs } from "@/components/site/InlineText";
import { ArrowMark, CheckMark, ChevronMark, DashMark } from "@/components/site/Marks";
import invoiceSample from "@/assets/primer/faktura-minimal.webp";
import type { FaqContent, LandingContent, LandingSection, Plan, PricingContent } from "@/content/types";

import { ContactForm } from "./ContactForm";

// The home page, section by section. Copy comes from the content files and the CMS; the examples
// (the invoice, the KPO rows, the conversion) are invented and labelled as examples.

type SectionProps = { section: LandingSection; link?: string | null };

function SectionLink({ section, href }: { section: LandingSection; href?: string | null }) {
  if (!href || !section.linkLabel) return null;
  return (
    <Link className="more" href={href}>
      {section.linkLabel}
      <ArrowMark />
    </Link>
  );
}

/** The opening: the hook, one sentence, the two actions, and the example under them. */
export function Hero({
  landing,
  signUp,
  children,
}: {
  landing: LandingContent;
  signUp: string;
  children: ReactNode;
}) {
  const comma = landing.hook.indexOf(", ");
  return (
    <section className="hero" aria-labelledby="udarna">
      <div className="wrap">
        <div className="hero__top">
          <h1 id="udarna" className="h1 hero__title">
            {comma > 0 ? (
              <>
                <span>{landing.hook.slice(0, comma + 1)}</span> <span className="hero__second">{landing.hook.slice(comma + 2)}</span>
              </>
            ) : (
              landing.hook
            )}
          </h1>
          <div className="hero__side">
            <p className="lead">{landing.supportingLine}</p>
            <div className="hero__actions">
              <a className="btn btn--primary" href={signUp}>
                {landing.primaryActionLabel}
                <ArrowMark />
              </a>
              <Link className="more" href="/kalkulator">
                {landing.secondaryActionLabel}
                <ArrowMark />
              </Link>
              <p className="hero__note">{landing.primaryActionNote}</p>
            </div>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

// The invoice sample is the app's own output: its "Minimal" template rendered with invented data
// (provenance in src/assets/primer/faktura-minimal.webp.json). The alt text carries its content.
const INVOICE_ALT =
  "Primer fakture iz aplikacije, izgled Minimalan, sa izmišljenim podacima. Faktura broj 11/2026, datum 30. novembar 2026, rok plaćanja 15. decembar 2026, period 1. do 30. novembar 2026. Izdavalac Studio Primer PR, Beograd, PIB 123456789, matični broj 12345678. Primalac Firma Test d.o.o., Novi Sad, PIB 987654321. Stavke: izrada veb-sajta, faza 2, 40 sati po 4.500,00 RSD, ukupno 180.000,00 RSD; održavanje servera, 1 mesec, 20.000,00 RSD. Ukupno za plaćanje 200.000,00 RSD. Podaci za uplatu: Primer banka a.d., račun 000-0000000000000-00. NBS IPS QR kod, ovde nacrtan primer koji se ne može skenirati. Napomena: nije u sistemu PDV-a po članu 33. Zakona o PDV-u. U uglu natpis pausalni-prihodi.com, kao na besplatnom planu.";

export function InvoiceSection({ section }: SectionProps) {
  return (
    <section className="sec sec--tint invoice" aria-labelledby="faktura">
      <div className="wrap invoice__grid">
        <div className="invoice__copy">
          <h2 id="faktura" className="h2">
            {section.title}
          </h2>
          <div className="lead prose-block">
            <Paragraphs text={section.body} />
          </div>
          {section.items.length ? (
            <dl className="facts">
              {section.items.map((item) => (
                <div key={item.title} className="facts__item">
                  <dt>{item.title}</dt>
                  <dd>{inline(item.text)}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <figure className="sheet">
          <a className="sheet__paper" href={invoiceSample.src} aria-label="Otvori primer fakture u punoj veličini">
            <Image src={invoiceSample} alt={INVOICE_ALT} sizes="(min-width: 960px) 520px, 92vw" placeholder="empty" />
          </a>
          <figcaption className="sheet__caption">Primer iz aplikacije, izgled Minimalan, izmišljeni podaci.</figcaption>
        </figure>
      </div>
    </section>
  );
}

/** "6.000.000 RSD u kalendarskoj godini" -> the figure and the period it covers. */
function splitLimit(title: string) {
  const at = title.indexOf(" RSD ");
  return at > 0 ? { figure: title.slice(0, at), period: title.slice(at + 5) } : { figure: title, period: "" };
}

export function LimitsSection({ section, link }: SectionProps) {
  return (
    <section className="sec limits" aria-labelledby="limiti">
      <div className="wrap">
        <div className="limits__head">
          <h2 id="limiti" className="h2">
            {section.title}
          </h2>
          <div className="lead prose-block">
            <Paragraphs text={section.body} />
          </div>
        </div>
        {section.items.length ? (
          <div className="limits__pair">
            {section.items.map((item, index) => {
              const { figure, period } = splitLimit(item.title);
              return (
                <article key={item.title} className={`limit limit--${index === 0 ? "year" : "rolling"}`}>
                  <h3 className="limit__title">
                    <span className="limit__figure num">{figure}</span>
                    <span className="limit__period">RSD {period}</span>
                  </h3>
                  {/* Twenty-four months: the calendar year is fixed, the 365 days move. */}
                  <div className="span" aria-hidden="true">
                    {Array.from({ length: 24 }, (_, cell) => (
                      <i key={cell} />
                    ))}
                  </div>
                  <p className="limit__text">{inline(item.text)}</p>
                </article>
              );
            })}
          </div>
        ) : null}
        <SectionLink section={section} href={link} />
      </div>
    </section>
  );
}

// An invented page of the book, in the columns of the KPO form the app exports.
const KPO_ROWS = [
  { no: 31, date: "14. 11. 2026.", text: "Faktura 10/2026, Firma Test d.o.o.", services: "180.000,00" },
  { no: 32, date: "2. 12. 2026.", text: "Faktura 11/2026, Firma Test d.o.o.", services: "200.000,00" },
  { no: 33, date: "9. 12. 2026.", text: "Faktura 12/2026, Primer d.o.o.", services: "80.000,00" },
];

export function BooksSection({
  kpo,
  kpoLink,
  foreign,
}: {
  kpo: LandingSection;
  kpoLink?: string | null;
  foreign: LandingSection;
}) {
  return (
    <section className="sec books">
      <div className="wrap books__grid">
        <article className="panel" aria-labelledby="kpo">
          <h2 id="kpo" className="h3 panel__title">
            {kpo.title}
          </h2>
          <div className="panel__text prose-block">
            <Paragraphs text={kpo.body} />
          </div>
          <SectionLink section={kpo} href={kpoLink} />
          <figure className="kpo">
            <table>
              <thead>
                <tr>
                  <th scope="col">Red. br.</th>
                  <th scope="col">Datum i opis knjiženja</th>
                  <th scope="col">Od prodaje proizvoda</th>
                  <th scope="col">Od izvršenih usluga</th>
                </tr>
              </thead>
              <tbody>
                {KPO_ROWS.map((row) => (
                  <tr key={row.no}>
                    <td className="num">{row.no}</td>
                    <td>
                      <span className="num kpo__date">{row.date}</span> {row.text}
                    </td>
                    <td />
                    <td className="num">{row.services}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption>Primer, izmišljeni podaci.</figcaption>
          </figure>
        </article>

        <article className="panel panel--tint" aria-labelledby="inostrani">
          <h2 id="inostrani" className="h3 panel__title">
            {foreign.title}
          </h2>
          <div className="panel__text prose-block">
            <Paragraphs text={foreign.body} />
          </div>
          {foreign.items.map((item) => (
            <p key={item.title} className="panel__note">
              <strong>{item.title}.</strong> {inline(item.text)}
            </p>
          ))}
          <figure className="rate">
            <p className="rate__sum num">
              <span>1.800 EUR</span>
              <span className="rate__op">×</span>
              <span>117,20</span>
              <span className="rate__op">=</span>
              <strong>210.960 RSD</strong>
            </p>
            <ul className="rate__counts">
              <li>
                <CheckMark />
                Ulazi u limit od 6.000.000 RSD
              </li>
              <li className="is-out">
                <DashMark />
                Ne ulazi u limit od 8.000.000 RSD
              </li>
            </ul>
            <figcaption>Primer, izmišljeni podaci.</figcaption>
          </figure>
        </article>
      </div>
    </section>
  );
}

const PERIOD: Record<string, string> = { month: "mesečno", year: "godišnje", forever: "" };

function PlanCard({
  plan,
  rows,
  signUp,
  more,
}: {
  plan: Plan;
  rows: { label: string; value: string }[];
  signUp: string;
  more: { href: string; label: string } | null;
}) {
  const [first, ...rest] = plan.prices;
  return (
    <article className={`plan plan--${plan.key}`}>
      <h3 className="plan__name">{plan.name}</h3>
      <p className="plan__price">
        <span className="plan__amount num">{first ? `${first.amount} €` : ""}</span>
        {first && PERIOD[first.period] ? <span className="plan__per">{PERIOD[first.period]}</span> : null}
        {first?.period === "forever" ? <span className="plan__alt">bez roka trajanja</span> : null}
        {rest.map((price) => (
          <span key={price.period} className="plan__alt">
            ili {price.amount} € {PERIOD[price.period]}
          </span>
        ))}
      </p>
      <p className="plan__text">{plan.description}</p>
      <ul className="plan__rows">
        {rows.map((row) => {
          const off = row.value === "Ne";
          return (
            <li key={row.label} className={off ? "is-off" : undefined}>
              {off ? <DashMark /> : <CheckMark />}
              <span>
                {row.label}
                {row.value !== "Da" && row.value !== "Ne" ? <em>{row.value}</em> : null}
              </span>
            </li>
          );
        })}
      </ul>
      {plan.key === "free" ? (
        <a className="btn btn--primary" href={signUp}>
          {plan.actionLabel}
          <ArrowMark />
        </a>
      ) : more ? (
        <Link className="btn btn--quiet" href={more.href}>
          {more.label}
          <ArrowMark />
        </Link>
      ) : null}
    </article>
  );
}

export function PlansSection({
  section,
  link,
  pricing,
  signUp,
}: SectionProps & { pricing: PricingContent; signUp: string }) {
  const rows = pricing.comparison.filter((row) => row.label !== "Cena");
  return (
    <section className="sec plans" aria-labelledby="planovi">
      <div className="wrap plans__grid">
        <div className="plans__copy">
          <h2 id="planovi" className="h2">
            {section.title}
          </h2>
          <div className="lead prose-block">
            <Paragraphs text={section.body} />
          </div>
        </div>
        <div className="plans__cards">
          {pricing.plans.map((plan) => (
            <PlanCard
              key={plan.key}
              plan={plan}
              signUp={signUp}
              more={link && section.linkLabel ? { href: link, label: section.linkLabel } : null}
              rows={rows.map((row) => ({ label: row.label, value: plan.key === "free" ? row.free : row.pro }))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function SefSection({
  section,
  link,
  planned,
}: SectionProps & { planned: LandingSection }) {
  return (
    <section className="sec sec--tint sef">
      <div className="wrap sef__grid">
        <div className="sef__copy" aria-labelledby="sef">
          <h2 id="sef" className="h2">
            {section.title}
          </h2>
          <div className="lead prose-block">
            <Paragraphs text={section.body} />
          </div>
          <SectionLink section={section} href={link} />
        </div>
        <aside className="soon" aria-labelledby="u-pripremi">
          <h2 id="u-pripremi" className="h3">
            {planned.title}
          </h2>
          <p className="soon__intro">{planned.body}</p>
          <ul className="soon__list">
            {planned.items.map((item) => (
              <li key={item.title}>
                {item.title}
                {item.text ? ` ${item.text}` : ""}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

export function FaqSection({ faq }: { faq: FaqContent }) {
  return (
    <section className="sec faq" aria-labelledby="pitanja">
      <div className="wrap faq__grid">
        <h2 id="pitanja" className="h2">
          {faq.heading}
        </h2>
        <div className="faq__list">
          {faq.items.map((item) => (
            <details key={item.question} className="faq__item">
              <summary>
                <span>{item.question}</span>
                <ChevronMark className="faq__chevron" />
              </summary>
              <div className="faq__answer prose-block">
                <Paragraphs text={item.answer} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ section, email }: SectionProps & { email: string }) {
  return (
    <section className="sec contact-sec" id="kontakt" aria-labelledby="kontakt-naslov">
      <div className="wrap contact-sec__grid">
        <div className="contact-sec__copy">
          <h2 id="kontakt-naslov" className="h2">
            {section.title}
          </h2>
          <div className="lead prose-block">
            <Paragraphs text={section.body} />
          </div>
          <p className="contact-sec__mail">
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
        <div className="contact-sec__form">
          <ContactForm email={email} />
        </div>
      </div>
    </section>
  );
}

export function ClosingSection({
  section,
  landing,
  signUp,
}: SectionProps & { landing: LandingContent; signUp: string }) {
  return (
    <section className="closing" aria-labelledby="zavrsni-poziv">
      <div className="wrap">
        <div className="closing__panel">
          <div>
            <h2 id="zavrsni-poziv" className="h2">
              {section.title}
            </h2>
            <p className="closing__text">{section.body}</p>
          </div>
          <div className="closing__actions">
            <a className="btn btn--accent" href={signUp}>
              {landing.primaryActionLabel}
              <ArrowMark />
            </a>
            <Link className="more" href="/kalkulator">
              {landing.secondaryActionLabel}
              <ArrowMark />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
