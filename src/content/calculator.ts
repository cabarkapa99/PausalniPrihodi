import type { CalculatorContent } from "./types";

// The limit calculator (/kalkulator). `calculator` is editable in the CMS (global "calculator");
// `calculatorUi` holds the form's microcopy and the result sentences, which follow the calculator's
// logic (src/lib/calculator.ts) and live only here.

export const calculator: CalculatorContent = {
  metaTitle: "Kalkulator limita za paušalce: 6 i 8 miliona dinara",
  metaDescription:
    "Upišite fakture i vidite koliko ste iskoristili od 6.000.000 RSD u godini i 8.000.000 RSD u 365 dana. Besplatno, bez naloga.",
  heading: "Kalkulator limita za paušalce",
  intro:
    "Upišite fakture koje ste izdali, sa datumom i iznosom, i vidite koliko ste iskoristili od limita od 6.000.000 RSD u kalendarskoj godini i od 8.000.000 RSD u 365 dana zaredom. Za račun vam ne treba nalog.",
  limitations:
    "Kalkulator sabira samo ono što upišete. Ne preuzima kurs NBS, ne zna da li ste u sistemu PDV-a, ne proverava test samostalnosti i ne zna za prihode koje niste upisali. Ne zamenjuje knjigovođu.",
  storageNote:
    "Upisani iznosi čuvaju se samo u vašem pregledaču, na ovom uređaju. Ne šaljemo ih nigde.",
  methodTitle: "Kako kalkulator računa",
  explanation: [
    {
      title: "Datumi",
      body:
        "Kalkulator računa po datumu fakture koji upišete, kao i aplikacija Paušalni Prihodi. Poreska uprava promet paušalca računa kada je račun izdat, bez obzira na to da li je i kada naplaćen.",
    },
    {
      title: "Limit od 6.000.000 RSD",
      body:
        "Sabiraju se sve fakture od 1. januara do 31. decembra izabrane godine, i domaće i inostrane. Iznose u evrima i dolarima kalkulator preračunava po kursu koji upišete.",
    },
    {
      title: "Limit od 8.000.000 RSD",
      body:
        "Sabiraju se fakture u 365 dana zaključno sa izabranim danom. Zakon o PDV-u govori o „prethodnih 12 meseci”; Poreska uprava u svom primeru taj period računa od dana do dana, na primer od 19. 8. 2022. do 18. 8. 2023. U prestupnoj godini 12 meseci ima 366 dana, a kalkulator i tada broji 365. Usluge inostranim firmama kalkulator ne računa u ovaj limit, jer se njihovo mesto prometa po pravilu nalazi u inostranstvu. Za usluge stranim fizičkim licima i za izvoz robe to po pravilu ne važi: njih označite kao domaće.",
    },
    {
      title: "Šta kalkulator ne računa",
      body:
        "Prihod koji se zbog testa samostalnosti oporezuje kao drugi prihod ne ulazi u limit od 6.000.000 RSD; kalkulator to ne zna, pa takve fakture nemojte upisivati.",
    },
  ],
  labels: {
    entryDate: "Datum fakture",
    entryAmount: "Iznos",
    addEntry: "Dodaj fakturu",
    calculate: "Izračunaj",
    calendarYearTotal: "Kalendarska godina",
    rollingTotal: "365 dana",
    remaining: "Preostalo do limita",
  },
  noscript:
    "Bez JavaScript-a dugme „Izračunaj” šalje upisane iznose serveru, u adresi strane, a server vraća zbir. Iznose ne upisujemo u bazu.",
  disclaimer:
    "Kalkulator je opšta informacija, ne poreski savet. Za svoj slučaj proverite sa knjigovođom ili Poreskom upravom.",
  ctaLine: "Da ovo ne računate ručno: aplikacija vodi oba zbira dok izdajete fakture.",
};

/** Placeholders: {godina}, {iznos}, {procenat}, {od}, {do}, {limit}, {broj}, {valuta}. */
export const calculatorUi = {
  fields: {
    dateHint: "Datum izdavanja računa.",
    amountHint: "Iznos fakture, na primer 250.000.",
    currency: "Valuta",
    currencyHint: "RSD, EUR ili USD.",
    rate: "Kurs prema dinaru",
    rateHint: "Srednji kurs NBS na dan transakcije, na primer 117,25.",
    client: "Klijent",
    clientDomestic: "Domaći",
    clientForeign: "Inostrani",
    clientHint: "Za EUR i USD podrazumevano inostrani; možete promeniti.",
    flag: "Ulazi u limit od 8.000.000 RSD",
    flagHint: "Usluga firmi iz inostranstva ne ulazi u limit od 8.000.000 RSD.",
    referenceDay: "Računaj 365 dana zaključno sa",
    referenceDayHint: "Podrazumevano: danas.",
    year: "Godina",
    yearHint: "Podrazumevano: tekuća godina.",
    row: "Faktura {broj}",
  },
  buttons: {
    remove: "Ukloni",
    clear: "Obriši sve",
    example: "Učitaj primer",
  },
  errors: {
    date: "Upišite datum fakture.",
    amount: "Upišite iznos veći od nule.",
    rate: "Za fakturu u {valuta} upišite kurs prema dinaru.",
    afterReferenceDay: "Datum je posle izabranog dana; ova faktura nije u zbiru za 365 dana.",
  },
  results: {
    yearHeading: "Kalendarska godina {godina}",
    rollingHeading: "365 dana, od {od} do {do}",
    yearUsed: "Iskorišćeno u {godina}: {iznos} od 6.000.000 RSD ({procenat}).",
    yearLeft: "Preostalo do limita od 6.000.000 RSD: {iznos}.",
    yearOver: "Zbir za {godina} je {iznos} iznad limita od 6.000.000 RSD.",
    rollingUsed: "Iskorišćeno od {od} do {do}: {iznos} od 8.000.000 RSD ({procenat}).",
    rollingLeft: "Preostalo do limita od 8.000.000 RSD: {iznos}.",
    rollingOver: "Zbir u ovih 365 dana je {iznos} iznad limita od 8.000.000 RSD.",
    canDomestic: "Domaćim klijentima danas možete da fakturišete još {iznos}, a da ne pređete nijedan limit.",
    canForeign: "Inostranim firmama danas možete da fakturišete još {iznos}, do limita od 6.000.000 RSD.",
    excludedOne: "{broj} faktura inostranim klijentima, ukupno {iznos}, nije u zbiru za 8.000.000 RSD.",
    excludedFew: "{broj} fakture inostranim klijentima, ukupno {iznos}, nisu u zbiru za 8.000.000 RSD.",
    excludedMany: "{broj} faktura inostranim klijentima, ukupno {iznos}, nije u zbiru za 8.000.000 RSD.",
    outsideOne: "{broj} faktura iz druge godine nije u zbiru za {godina}.",
    outsideFew: "{broj} fakture iz drugih godina nisu u zbiru za {godina}.",
    outsideMany: "{broj} faktura iz drugih godina nije u zbiru za {godina}.",
    empty: "Upišite prvu fakturu: datum i iznos.",
  },
  thresholds: {
    near: "Iskoristili ste {procenat} limita od {limit}. Ostaje {iznos}: dobro je da sa knjigovođom proverite plan za ostatak perioda.",
    overYear:
      "Zbir je prešao limit od 6.000.000 RSD. Poreska uprava tada rešenjem određuje od kada vodite poslovne knjige; šta sledi, pročitajte u vodiču o limitima.",
    overRolling:
      "Zbir u 365 dana prešao je 8.000.000 RSD. Po Zakonu o PDV-u evidenciona prijava se podnosi u roku od pet dana od dana kada je taj promet ostvaren; detalji su u vodiču o limitima.",
    overLink: "Šta se dešava kada se limit pređe",
    overHref: "/vodici/limiti-za-pausalce",
  },
} as const;
