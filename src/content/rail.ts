// The limits example on the home page and the calculator's chart (src/components/limits): the
// tiles' and the chart's labels, the legend, the helper and screen-reader texts, and the invented
// example year. Repository copy only (not in the CMS): the words follow the chart's behaviour and
// the limits module.
//
// Placeholders in braces are filled by the components: {iznos}, {od}, {do}, {mesec}, {godina},
// {broj}, {stanje}, {fakture}, {godinaIznos}, {godinaOstatak}, {danaIznos}, {danaOstatak}.

export const MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAJ", "JUN", "JUL", "AVG", "SEP", "OKT", "NOV", "DEC"] as const;

export const MONTHS = [
  "januar",
  "februar",
  "mart",
  "april",
  "maj",
  "jun",
  "jul",
  "avgust",
  "septembar",
  "oktobar",
  "novembar",
  "decembar",
] as const;

/** Genitive, for "od januara 2025. do decembra 2026.". */
export const MONTHS_GENITIVE = [
  "januara",
  "februara",
  "marta",
  "aprila",
  "maja",
  "juna",
  "jula",
  "avgusta",
  "septembra",
  "oktobra",
  "novembra",
  "decembra",
] as const;

export const rail = {
  readings: {
    yearFull: "Kalendarska godina {godina}: limit 6.000.000 RSD",
    rollingFull: "Bilo kojih 365 dana zaredom: limit 8.000.000 RSD",
  },
  legend: {
    title: "Oznake na grafikonu",
  },
  chart: {
    window: "365 dana",
    today: "danas",
    domestic: "Domaći klijenti",
    foreign: "Strane firme",
    draft: "Nacrti",
    empty: "Bez faktura",
    future: "Mesec još nije počeo",
    foreignNote: "ulaze u 6.000.000, ne u 8.000.000",
    yearName: "Godina {godina}",
    rollingName: "Bilo kojih 365 dana",
    yearCap: "limit 6.000.000 RSD",
    rollingCap: "limit 8.000.000 RSD",
    leftUnit: "RSD preostalo",
    overUnit: "RSD iznad limita",
    usedOf: "Iskorišćeno {iznos}",
  },
  whatIf: {
    title: "Šta ako izdate i ove nacrte?",
    add: "Dodaj nacrt od {iznos} dinara u zbir",
    foreign: "strana firma",
  },
  // The model of the year behind the opening of the home page (src/components/scene) and the
  // words that pass over it.
  story: {
    yearCap: "6.000.000",
    yearCapUnit: "limit za godinu",
    daysCap: "8.000.000",
    daysCapUnit: "limit za 365 dana",
    yearLine: "U primeru za {godina}. godinu: izdato {iznos} RSD, ostaje {ostatak} RSD.",
    daysLine:
      "U primeru je u 365 dana od {od} do {do} domaćim klijentima izdato {iznos} RSD. Ostaje {ostatak} RSD. Fakture stranim firmama se ne sabiraju.",
    tryTitle: "Probajte na primeru",
    tryLead: "Pomerite narandžasti okvir i uključite nacrte. Oba zbira se menjaju odmah.",
  },
  example: {
    tag: "Primer",
    title: "Godina jednog paušalca, izmišljene fakture",
    caption: "Prevucite narandžasti okvir da vidite bilo kojih 365 dana.",
    reset: "Vrati primer",
    resetLabel: "Vrati primer na početne iznose",
  },
  help: {
    dragPointer: "Prevucite okvir da vidite bilo kojih 365 dana.",
    stepBack: "Pomeri okvir mesec unazad",
    stepForward: "Pomeri okvir mesec unapred",
  },
  sr: {
    strip:
      "Primer godine paušalca: 24 meseca, od {od} do {do}. Po mesecima su prikazane fakture. Okvir od 365 dana pokazuje zbir za limit od 8.000.000 dinara.",
    stripOwn:
      "Vaše fakture po mesecima: 24 meseca, od {od} do {do}. Okvir od 365 dana pokazuje zbir za limit od 8.000.000 dinara.",
    readings:
      "Kalendarska godina {godina}: iskorišćeno {godinaIznos} dinara, {godinaOstatak}. 365 dana, od {od} do {do}: iskorišćeno {danaIznos} dinara, {danaOstatak}.",
    remainingYear: "preostalo {iznos} od 6.000.000",
    remainingRolling: "preostalo {iznos} od 8.000.000",
    overYear: "iznad limita od 6.000.000 za {iznos}",
    overRolling: "iznad limita od 8.000.000 za {iznos}",
    frame: "{mesec} {godina}: {broj} {fakture}, ukupno {iznos} dinara. {stanje}",
    frameEmpty: "{mesec} {godina}: bez faktura.",
    frameFuture: "{mesec} {godina}: budući mesec, bez faktura.",
    statePaid: "Plaćeno.",
    stateSent: "Poslato, uplata se čeka.",
    stateMixed: "Deo faktura čeka uplatu.",
    bracket: "Okvir od 365 dana",
    bracketValue: "od {od} do {do}",
  },
} as const;

// ---------------------------------------------------------------------------------------------
// The example year: invented, labelled PRIMER on the page. A freelancer with one foreign client
// (1.800 EUR a quarter at 117,20 RSD) and a few domestic ones. Placed by months before the current
// month, so the example always ends today: the calendar year stays comfortably under 6.000.000 RSD
// while the 12 months from July of last year to June of this year come close to 8.000.000 RSD.

export type ExampleInvoice = {
  id: string;
  /** 0 = the current month, 1 = the month before, ... up to 23. */
  monthsAgo: number;
  day: number;
  amountRsd: number;
  foreign: boolean;
  status: "paid" | "sent";
};

export type ExampleDraft = { id: string; amountRsd: number; foreign: boolean };

const FOREIGN_QUARTER = 210_960; // 1.800 EUR × 117,20

const domestic: [monthsAgo: number, day: number, amount: number, status?: "sent"][] = [
  [22, 14, 140_000],
  [20, 8, 95_000],
  [19, 20, 100_000],
  [17, 15, 650_000],
  [16, 18, 720_000],
  [15, 5, 480_000],
  [15, 25, 300_000],
  [14, 16, 690_000],
  [13, 14, 760_000],
  [12, 12, 700_000],
  [11, 20, 520_000],
  [10, 17, 610_000],
  [9, 6, 480_000],
  [9, 27, 120_000],
  [8, 15, 530_000],
  [7, 19, 540_000],
  [6, 26, 500_000],
  [5, 10, 90_000],
  [3, 22, 120_000],
  [1, 18, 110_000, "sent"],
  [0, 5, 80_000, "sent"],
];

export const exampleInvoices: ExampleInvoice[] = [
  ...domestic.map(([monthsAgo, day, amountRsd, status]) => ({
    id: `d${monthsAgo}-${day}`,
    monthsAgo,
    day,
    amountRsd,
    foreign: false,
    status: status ?? ("paid" as const),
  })),
  ...[22, 19, 16, 13, 10, 7, 4, 1].map((monthsAgo) => ({
    id: `f${monthsAgo}`,
    monthsAgo,
    day: 28,
    amountRsd: FOREIGN_QUARTER,
    foreign: true,
    status: monthsAgo === 1 ? ("sent" as const) : ("paid" as const),
  })),
];

export const exampleDrafts: ExampleDraft[] = [
  { id: "n1", amountRsd: 250_000, foreign: false },
  { id: "n2", amountRsd: 180_000, foreign: false },
  { id: "n3", amountRsd: 175_800, foreign: true },
];
