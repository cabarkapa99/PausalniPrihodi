import Link from "next/link";
import type { CSSProperties } from "react";

import { inline, Paragraphs } from "@/components/site/InlineText";
import { ArrowMark, ChevronMark, CrossMark, NotchMark, PinMark } from "@/components/site/Marks";
import { Fitted, Splice } from "@/components/site/Splice";
import { rail } from "@/content/rail";
import type { CalendarDate } from "@/lib/limits";
import type { FaqContent, LandingContent, LandingSection, PricingContent } from "@/content/types";

import { ContactForm } from "./ContactForm";
import { InvoiceSample } from "./InvoiceSample";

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
      <Fitted as="h1" id="udarna" className="hook__line" text={landing.hook} max="5.5rem" />
      <p className="hook__support text">{landing.supportingLine}</p>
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
      <a className="action" href={signUp}>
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

export function InvoiceSection({ section, referenceDate }: SectionProps & { referenceDate: CalendarDate }) {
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
      <div className="sec__table field--orange">
        <InvoiceSample referenceDate={referenceDate} tag={rail.example.tag} />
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
        <Fitted as="h2" id="kpo" text={section.title} max="6rem" />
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

const DROPS = [10, 34, 18, 44, 22, 6];

export function PlannedSection({ section }: SectionProps) {
  return (
    <section className="sec sec--plan bench" aria-labelledby="u-pripremi">
      <Splice id="u-pripremi" className="sec__splice">
        {section.title}
      </Splice>
      <p className="sec__intro">{section.body}</p>
      <ul className="hang">
        {section.items.map((item, index) => (
          <li key={item.title} className="hang__item" style={{ "--drop": `${DROPS[index % DROPS.length]}px` } as CSSProperties}>
            <PinMark className="hang__pin" />
            <span className="hang__thread" aria-hidden="true" />
            <span className="window window--small hang__tag">
              <span className="hang__text">{item.title}</span>
              {item.text ? <span className="hang__more">{item.text}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FaqSection({ faq }: { faq: FaqContent }) {
  return (
    <section className="sec sec--faq bench" aria-labelledby="pitanja">
      <div className="sec__title field--orange fit">
        <Fitted as="h2" id="pitanja" text={faq.heading} max="9rem" />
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
        <Fitted as="h2" id="zavrsni-poziv" text={section.title} max="8rem" />
      </div>
      <div className="sec__close-body">
        <p className="text">{section.body}</p>
        <div className="sec__close-actions">
          <a className="action" href={signUp}>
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
