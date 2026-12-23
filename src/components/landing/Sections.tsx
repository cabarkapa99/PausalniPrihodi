import Image from "next/image";
import Link from "next/link";

import { inline, Paragraphs } from "@/components/site/InlineText";
import { ArrowMark, ChevronMark, CrossMark, NotchMark, PinMark } from "@/components/site/Marks";
import { Fitted, Splice } from "@/components/site/Splice";
import { rail } from "@/content/rail";
import invoiceSample from "@/assets/primer/faktura-minimal.webp";
import type { FaqContent, LandingContent, LandingSection, PricingContent } from "@/content/types";

import { ContactForm } from "./ContactForm";

// The sections after the first viewport, each strung on the strip with its own composition. A
// section's heading sits on a spliced piece of the strip; the running copy sits in white windows.

type SectionProps = { section: LandingSection; link?: string | null };

function SectionLink({ section, href }: { section: LandingSection; href?: string | null }) {
  if (!href || !section.linkLabel) return null;
  return (
    <Link className="cue" href={href}>
      {section.linkLabel}
      <ArrowMark />
    </Link>
  );
}

/** The hook window of the first viewport: twelve cells, the hook in fitted capitals, one sentence. */
export function HookWindow({ landing }: { landing: LandingContent }) {
  return (
    <div className="window hook fit">
      <Fitted as="h1" id="udarna" className="hook__line" text={landing.hook} max="3.5rem" />
      <p className="hook__support text">{landing.supportingLine}</p>
    </div>
  );
}

/**
 * On phones the opening carries the action too: a slim orange field with a compact plate, directly
 * under the hook (hidden from 700 px, where the full field sits beside the hook).
 */
export function QuickAction({ landing, signUp }: { landing: LandingContent; signUp: string }) {
  return (
    <div className="quick-action field--orange">
      <a className="action action--plate action--compact" href={signUp}>
        {landing.primaryActionLabel}
        <ArrowMark />
      </a>
      <p className="quick-action__note">{landing.primaryActionNote}</p>
    </div>
  );
}

/** The orange field on the right third: the primary action, the line under it, the quiet second action. */
export function ActionField({
  landing,
  signUp,
  calculatorHref = "/kalkulator",
}: {
  landing: LandingContent;
  signUp: string;
  calculatorHref?: string;
}) {
  return (
    <div className="action-field field--orange">
      <a className="action action--plate" href={signUp}>
        {landing.primaryActionLabel}
        <ArrowMark />
      </a>
      <p className="action-field__note">{landing.primaryActionNote}</p>
      <Link className="cue action-field__second" href={calculatorHref}>
        {landing.secondaryActionLabel}
        <ChevronMark />
      </Link>
    </div>
  );
}

// The invoice sample is the app's own output: its "Minimal" template rendered with invented data
// (provenance in src/assets/primer/faktura-minimal.webp.json). The alt text carries its content.
const INVOICE_OPEN = "Otvori fakturu u punoj veličini";

const INVOICE_ALT =
  "Primer fakture iz aplikacije, izgled Minimalan, sa izmišljenim podacima. Faktura broj 11/2026, datum 30. novembar 2026, rok plaćanja 15. decembar 2026, period 1. do 30. novembar 2026. Izdavalac Studio Primer PR, Beograd, PIB 123456789, matični broj 12345678. Primalac Firma Test d.o.o., Novi Sad, PIB 987654321. Stavke: izrada veb-sajta, faza 2, 40 sati po 4.500,00 RSD, ukupno 180.000,00 RSD; održavanje servera, 1 mesec, 20.000,00 RSD. Ukupno za plaćanje 200.000,00 RSD. Podaci za uplatu: Primer banka a.d., račun 000-0000000000000-00. NBS IPS QR kod, ovde nacrtan primer koji se ne može skenirati. Napomena: nije u sistemu PDV-a po članu 33. Zakona o PDV-u. U uglu natpis pausalni-prihodi.com, kao na besplatnom planu.";

export function InvoiceSection({ section }: SectionProps) {
  return (
    <section className="sec sec--faktura bench" aria-labelledby="faktura">
      <Splice id="faktura" className="sec__splice">
        {section.title}
      </Splice>
      <div className="window sec__body text">
        <Paragraphs text={section.body} />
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
      <div className="sec__table sec__sample field--orange">
        <figure className="sample">
          <span className="sample__tag">{rail.example.tag}</span>
          <div className="sample__window">
            <Image
              src={invoiceSample}
              alt={INVOICE_ALT}
              sizes="(min-width: 1100px) 40vw, 88vw"
              placeholder="empty"
            />
          </div>
          {/* The plate is small on a phone: the whole plate opens the image at full size. */}
          <figcaption className="sample__caption">
            <a className="cue sample__open" href={invoiceSample.src}>
              {INVOICE_OPEN}
              <ChevronMark />
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function LimitsSection({ section, link }: SectionProps) {
  return (
    <section className="sec sec--limiti bench" aria-labelledby="limiti">
      <Splice id="limiti" className="sec__splice">
        {section.title}
      </Splice>
      <div className="window sec__body text">
        <Paragraphs text={section.body} />
      </div>
      <div className="sec__after">
        <SectionLink section={section} href={link} />
      </div>
    </section>
  );
}

export function KpoSection({ section, link }: SectionProps) {
  return (
    <section className="sec sec--kpo bench field--orange" aria-labelledby="kpo">
      <div className="sec__title fit">
        <Fitted as="h2" id="kpo" text={section.title} max="4rem" />
      </div>
      <div className="window sec__body text">
        <Paragraphs text={section.body} />
        <SectionLink section={section} href={link} />
      </div>
    </section>
  );
}

export function ForeignSection({ section }: SectionProps) {
  return (
    <section className="sec sec--inostrani bench" aria-labelledby="inostrani">
      <figure className="macro" aria-labelledby="inostrani-mark">
        <div className="macro__film">
          <div className="macro__frame">
            <span className="macro__total num">210.960</span>
            <span className="macro__band">
              <CrossMark className="mark__cross" />
            </span>
            <span className="macro__amount">1.800 EUR × 117,20</span>
          </div>
        </div>
        <figcaption id="inostrani-mark" className="macro__caption">
          <NotchMark className="macro__notch" />
          <span className="label">{rail.legend.foreign.label}</span>
          <span>{rail.legend.foreign.text}</span>
        </figcaption>
      </figure>
      <Splice id="inostrani" className="sec__splice">
        {section.title}
      </Splice>
      <div className="window sec__body text">
        <Paragraphs text={section.body} />
      </div>
      {section.items.map((item) => (
        <aside key={item.title} className="window window--small sec__note">
          <h3 className="label">{item.title}</h3>
          <p>{inline(item.text)}</p>
        </aside>
      ))}
    </section>
  );
}

export function PlansSection({ section, link, pricing }: SectionProps & { pricing: PricingContent }) {
  const free = pricing.plans.find((plan) => plan.key === "free");
  const pro = pricing.plans.find((plan) => plan.key === "pro");
  return (
    <section className="sec sec--planovi bench" aria-labelledby="planovi">
      <Splice id="planovi" className="sec__splice">
        {section.title}
      </Splice>
      <div className="window sec__body text">
        <Paragraphs text={section.body} />
      </div>
      <div className="sec__table field--orange">
        <div className="window compare">
          <table>
            <caption className="sr-only">{section.title}</caption>
            <thead>
              <tr>
                <td />
                <th scope="col">{free?.name ?? "Besplatan plan"}</th>
                <th scope="col">{pro?.name ?? "Pro"}</th>
              </tr>
            </thead>
            <tbody>
              {pricing.comparison.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.free}</td>
                  <td>{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SectionLink section={section} href={link} />
      </div>
    </section>
  );
}

export function SefSection({ section, link }: SectionProps) {
  return (
    <section className="sec sec--sef bench" aria-labelledby="sef">
      <Splice id="sef" className="sec__splice">
        {section.title}
      </Splice>
      <div className="window sec__body text">
        <Paragraphs text={section.body} />
      </div>
      <div className="sec__after">
        <SectionLink section={section} href={link} />
      </div>
    </section>
  );
}

export function PlannedSection({ section }: SectionProps) {
  return (
    <section className="sec sec--plan bench" aria-labelledby="u-pripremi">
      <Splice id="u-pripremi" className="sec__splice">
        {section.title}
      </Splice>
      <div className="window plan-list">
        <p className="plan-list__intro">{section.body}</p>
        <ul>
          {section.items.map((item) => (
            <li key={item.title}>
              <PinMark className="plan-list__pin" />
              <span>
                {item.title}
                {item.text ? ` ${item.text}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FaqSection({ faq }: { faq: FaqContent }) {
  return (
    <section className="sec sec--faq bench" aria-labelledby="pitanja">
      <div className="sec__title field--orange fit">
        <Fitted as="h2" id="pitanja" text={faq.heading} max="4.5rem" />
      </div>
      <div className="faq">
        {faq.items.map((item) => (
          <details key={item.question} className="window window--small faq__item">
            <summary>
              <span>{item.question}</span>
              <ChevronMark className="faq__chevron" />
            </summary>
            <div className="faq__answer text">
              <Paragraphs text={item.answer} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ContactSection({ section, email }: SectionProps & { email: string }) {
  return (
    <section className="sec sec--kontakt bench" id="kontakt" aria-labelledby="kontakt-naslov">
      <Splice id="kontakt-naslov" className="sec__splice">
        {section.title}
      </Splice>
      <div className="sec__aside text">
        <Paragraphs text={section.body} />
        <p className="sec__mail">
          <span className="label">Podrška</span> <a href={`mailto:${email}`}>{email}</a>
        </p>
      </div>
      <div className="window sec__form">
        <ContactForm email={email} />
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
    <section className="sec sec--close bench field--orange" aria-labelledby="zavrsni-poziv">
      <div className="sec__title fit">
        <Fitted as="h2" id="zavrsni-poziv" text={section.title} max="4.5rem" />
      </div>
      <div className="sec__close-body">
        <p className="text">{section.body}</p>
        <div className="sec__close-actions">
          <a className="action action--plate" href={signUp}>
            {landing.primaryActionLabel}
            <ArrowMark />
          </a>
          <Link className="cue" href="/kalkulator">
            {landing.secondaryActionLabel}
            <ChevronMark />
          </Link>
        </div>
      </div>
    </section>
  );
}
