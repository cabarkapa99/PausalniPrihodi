// The strip ("traka") on the home page and the calculator: its labels, legend, helper and
// screen-reader texts, and the invented example year. Repository copy only (not in the CMS): the
// words follow the strip's behaviour and the limits module.
//
// Placeholders in braces are filled by the strip: {iznos}, {od}, {do}, {mesec}, {godina}, {broj},
// {stanje}, {datum}.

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
    yearShort: "GODINA {godina}",
    yearFull: "Kalendarska godina {godina}: limit 6.000.000 RSD",
    rollingShort: "365 DANA",
    rollingFull: "Bilo kojih 365 dana zaredom: limit 8.000.000 RSD",
    yearLimit: "LIMIT 6.000.000",
    rollingLimit: "LIMIT 8.000.000",
    used: "Iskorišćeno",
    left: "Preostalo",
    leftFull: "Preostalo do limita",
    over: "Iznad limita",
    overFull: "Iznad limita za {iznos}",
    period: "{od} do {do}",
  },
  legend: {
    title: "Oznake na traci",
    paid: { label: "PLAĆENO", text: "Faktura je izdata i uplata je stigla." },
    sent: { label: "POSLATO", text: "Faktura je izdata i poslata, uplata se čeka." },
    draft: { label: "NACRT", text: "Faktura još nije izdata i ne ulazi u zbir." },
    today: { label: "DANAS", text: "Današnji dan." },
    future: { label: "BUDUĆI MESECI", text: "Meseci koji još nisu počeli." },
    foreign: { label: "STRANA FIRMA", text: "Faktura stranoj firmi: ulazi u limit od 6.000.000, ne i u 8.000.000." },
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
    note: "Nacrt ne ulazi u zbir dok ga ne izdate.",
    add: "Dodaj nacrt od {iznos} dinara u zbir",
    foreign: "strana firma",
  },
  example: {
    tag: "Primer",
    title: "Godina jednog paušalca, izmišljene fakture",
    caption: "Prevucite narandžasti okvir da vidite bilo kojih 365 dana.",
    captionApp:
      "U aplikaciji isti zbir vidite na stranici Prihodi, gde su plaćene i poslate fakture prikazane odvojeno.",
    reset: "Vrati primer",
    resetLabel: "Vrati primer na početne iznose",
  },
  help: {
    dragPointer: "Prevucite okvir da vidite bilo kojih 365 dana.",
    dragKeys: "Strelice levo i desno pomeraju okvir za jedan mesec.",
    edit: "Kliknite na iznos da ga promenite.",
    pinPointer: "Prevucite nacrt na traku da ga izdate.",
    pinKeys: "Enter izdaje izabrani nacrt u ovom mesecu.",
    amountError: "Upišite iznos u dinarima, na primer 250.000.",
    unpin: "Vrati na iglu",
    unpinLabel: "Vrati nacrt od {iznos} dinara na iglu",
    save: "Sačuvaj",
    cancel: "Odustani",
    stepBack: "Pomeri okvir mesec unazad",
    stepForward: "Pomeri okvir mesec unapred",
    stopped: "Ovde ste stali",
  },
  sr: {
    strip:
      "Primer godine paušalca: 24 meseca, od {od} do {do}. Na mesecima su označene fakture. Okvir od 365 dana pokazuje zbir za limit od 8.000.000 dinara.",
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
    today: "Danas, {datum}.",
    mark: "Faktura od {iznos} dinara, {stanje}. Pritisnite Enter da promenite iznos.",
    markForeign:
      "Faktura stranoj firmi od {iznos} dinara, {stanje}. Ulazi u godišnji limit, ne u limit od 365 dana.",
    markStatePaid: "plaćena",
    markStateSent: "poslata",
    bracket: "Okvir od 365 dana",
    bracketValue: "od {od} do {do}",
    draft: "Nacrt fakture od {iznos} dinara. Pritisnite Enter da ga izdate u mesecu {mesec}.",
    draftForeign: "Nacrt fakture stranoj firmi od {iznos} dinara. Pritisnite Enter da ga izdate u mesecu {mesec}.",
    amountInput: "Iznos fakture za {mesec} {godina}, u dinarima",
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
