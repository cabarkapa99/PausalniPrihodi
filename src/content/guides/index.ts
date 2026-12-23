import type { GuideMeta } from "../types";

// Guides: metadata here, body in `<slug>.md` next to this file (Markdown: headings, lists, links,
// bold, italic, quotes). Unpublished guides are shown only in development.
// Every guide is reviewed by the owner for legal accuracy before `published` becomes true.

export const guides: GuideMeta[] = [
  {
    slug: "limiti-za-pausalce",
    title: "Limiti za paušalce: 6 i 8 miliona dinara",
    summary:
      "Kako se računaju godišnji limit od 6.000.000 i limit od 8.000.000 dinara u 365 dana, i zašto se drugi pomera sa kalendarom.",
    lastModified: "2026-12-23",
    published: false,
    sources: [{ title: "Poreska uprava Republike Srbije", url: "https://www.purs.gov.rs" }],
  },
  {
    slug: "kpo-knjiga",
    title: "KPO knjiga: šta upisujete i kada",
    summary: "Šta je knjiga o ostvarenom prometu, šta se u nju upisuje i kako je voditi uz fakture.",
    lastModified: "2026-12-23",
    published: false,
    sources: [{ title: "Poreska uprava Republike Srbije", url: "https://www.purs.gov.rs" }],
  },
  {
    slug: "test-samostalnosti",
    title: "Test samostalnosti za paušalce",
    summary:
      "Kriterijumi testa samostalnosti, zašto je važan udeo jednog klijenta u prihodu i šta znači granica od 70%.",
    lastModified: "2026-12-23",
    published: false,
    sources: [{ title: "Poreska uprava Republike Srbije", url: "https://www.purs.gov.rs" }],
  },
  {
    slug: "sef-za-pausalce",
    title: "SEF za paušalce: kada je obavezan",
    summary:
      "Kada paušalac mora da izdaje elektronske fakture kroz Sistem eFaktura, a kada mu SEF nije potreban.",
    lastModified: "2026-12-23",
    published: false,
    sources: [{ title: "Sistem eFaktura", url: "https://www.efaktura.gov.rs" }],
  },
  {
    slug: "sta-mora-da-sadrzi-faktura",
    title: "Šta mora da sadrži faktura paušalca",
    summary: "Obavezni podaci na domaćoj i inostranoj fakturi i napomena o PDV-u za paušalce.",
    lastModified: "2026-12-23",
    published: false,
    sources: [],
  },
];
