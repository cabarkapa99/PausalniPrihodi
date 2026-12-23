import type { Metadata } from "next";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getCalculator, getSite, paragraphs } from "@/lib/content";
import { LIMIT_CALENDAR_YEAR_RSD, LIMIT_ROLLING_365_RSD } from "@/lib/limits";
import { absoluteUrl } from "@/lib/site";

// The limit calculator. For now the explanation and a form shell that works without JavaScript
// (it only reloads the page); the redesign adds the interactive calculator on top of
// src/lib/limits.ts.

export const revalidate = 43200;

const ROWS = 3;

export async function generateMetadata(): Promise<Metadata> {
  const calculator = await getCalculator();
  const canonical = absoluteUrl("/kalkulator");
  return {
    title: calculator.heading,
    description: calculator.intro,
    alternates: { canonical },
    openGraph: { title: calculator.heading, description: calculator.intro, url: canonical },
  };
}

const rsd = (amount: number) => `${amount.toLocaleString("sr-Latn-RS")} RSD`;

export default async function CalculatorPage() {
  const [site, calculator] = await Promise.all([getSite(), getCalculator()]);
  const { labels } = calculator;

  return (
    <div className="min-h-screen bg-background">
      <Navbar siteName={site.siteName} appUrl={site.appUrl} />
      <main className="container py-12">
        <h1>{calculator.heading}</h1>
        {paragraphs(calculator.intro).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}

        <form method="get" action="/kalkulator" aria-describedby="calculator-noscript">
          <fieldset>
            <legend>
              {labels.calendarYearTotal}: {rsd(LIMIT_CALENDAR_YEAR_RSD)} · {labels.rollingTotal}:{" "}
              {rsd(LIMIT_ROLLING_365_RSD)}
            </legend>
            {Array.from({ length: ROWS }, (_, index) => (
              <div key={index}>
                <label htmlFor={`date-${index}`}>{labels.entryDate}</label>
                <input id={`date-${index}`} name="date" type="date" />
                <label htmlFor={`amount-${index}`}>{labels.entryAmount}</label>
                <input id={`amount-${index}`} name="amount" type="number" min={0} step={1} inputMode="numeric" />
              </div>
            ))}
          </fieldset>
          <button type="submit">{labels.calculate}</button>
          <output htmlFor={Array.from({ length: ROWS }, (_, index) => `amount-${index}`).join(" ")} aria-live="polite" />
        </form>
        <noscript>
          <p id="calculator-noscript">{calculator.noscript}</p>
        </noscript>

        {calculator.explanation.map((block) => (
          <section key={block.title}>
            <h2>{block.title}</h2>
            {paragraphs(block.body).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}

        <p>{calculator.disclaimer}</p>
      </main>
      <Footer siteName={site.siteName} />
    </div>
  );
}
