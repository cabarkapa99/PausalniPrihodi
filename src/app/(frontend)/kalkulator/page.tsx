import type { Metadata } from "next";
import { unstable_cache } from "next/cache";

import { Calculator } from "@/components/calculator/Calculator";
import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { Paragraphs } from "@/components/site/InlineText";
import { appLinks, getCalculator, getLanding, getSite, linkablePath } from "@/lib/content";
import { parseCalculatorQuery } from "@/lib/calculator";
import { belgradeDate } from "@/lib/limits";
import { absoluteUrl } from "@/lib/site";

// The limit calculator. It calculates in the browser; without JavaScript the same form is sent here
// as a GET and calculated on the server with the same functions (src/lib/calculator.ts), so this
// route renders per request. Its CMS copy is cached for 12 hours (and refreshed on save), so a
// visit does not read the database.

const content = unstable_cache(
  async () => {
    const [site, landing, calculator, overLinkable] = await Promise.all([
      getSite(),
      getLanding(),
      getCalculator(),
      linkablePath("/vodici/limiti-za-pausalce"),
    ]);
    return { site, landing, calculator, overHref: overLinkable ? "/vodici/limiti-za-pausalce" : null };
  },
  ["kalkulator-content"],
  { revalidate: 43200, tags: ["cms"] },
);

export async function generateMetadata(): Promise<Metadata> {
  const { calculator } = await content();
  const canonical = absoluteUrl("/kalkulator");
  return {
    title: { absolute: calculator.metaTitle },
    description: calculator.metaDescription,
    alternates: { canonical },
    openGraph: { title: calculator.metaTitle, description: calculator.metaDescription, url: canonical },
  };
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CalculatorPage({ searchParams }: Props) {
  const [{ site, landing, calculator, overHref }, query] = await Promise.all([content(), searchParams]);
  const parsed = parseCalculatorQuery(query);
  const links = appLinks(site);
  const today = belgradeDate(new Date());

  return (
    <>
      <Head place="kalkulator" appUrl={site.appUrl} />
      <main id="sadrzaj">
        <Calculator
          content={calculator}
          primaryActionLabel={landing.primaryActionLabel}
          primaryActionNote={landing.primaryActionNote}
          signUp={links.signUp}
          overHref={overHref}
          referenceDate={today}
          initialRows={parsed.rows}
          initialYear={parsed.year}
          initialReferenceDay={parsed.referenceDay}
          fromQuery={parsed.submitted}
        />
        <section className="sec method" aria-labelledby="kako-racuna">
          <div className="wrap">
            <h2 id="kako-racuna" className="h2">
              {calculator.methodTitle}
            </h2>
            <div className="notes method__notes">
              {calculator.explanation.map((block) => (
                <div key={block.title} className="note">
                  <h3 className="h3">{block.title}</h3>
                  <div className="note__body prose-block">
                    <Paragraphs text={block.body} />
                  </div>
                </div>
              ))}
            </div>
            <p className="method__disclaimer">{calculator.disclaimer}</p>
          </div>
        </section>
      </main>
      <Footer site={site} />
    </>
  );
}
