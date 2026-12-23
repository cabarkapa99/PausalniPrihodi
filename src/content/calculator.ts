import type { CalculatorContent } from "./types";

// Copy marked [NACRT] is a draft placeholder for the final Serbian copy.

export const calculator: CalculatorContent = {
  heading: "Kalkulator limita za paušalce",
  intro:
    "Upišite šta ste fakturisali i kada, i vidite koliko vam je ostalo do limita od 6.000.000 dinara u kalendarskoj godini i 8.000.000 dinara u 365 dana.",
  explanation: [
    {
      title: "Limit od 6.000.000 dinara",
      body:
        "Računa se prihod od 1. januara do 31. decembra iste godine. Sa novom godinom ovaj zbir kreće od nule.",
    },
    {
      title: "Limit od 8.000.000 dinara",
      body:
        "Računa se prihod u bilo kojih 365 uzastopnih dana, bez obzira na kalendarsku godinu. Zato se može preći i kada je godišnji zbir ispod 6 miliona: na primer, jesen jedne i proleće sledeće godine zajedno.",
    },
    {
      title: "Šta se računa",
      body:
        "[NACRT] Objašnjenje koji iznosi ulaze u limit (fakturisano, naplaćeno, kurs za fakture u stranoj valuti) sledi uz konačan tekst vodiča.",
    },
  ],
  labels: {
    entryDate: "Datum fakture",
    entryAmount: "Iznos u dinarima",
    addEntry: "Dodaj fakturu",
    calculate: "Izračunaj",
    calendarYearTotal: "Ove kalendarske godine",
    rollingTotal: "U poslednjih 365 dana",
    remaining: "Ostalo do limita",
  },
  noscript:
    "Kalkulator računa u vašem pregledaču i za to mu treba JavaScript. Bez njega možete pročitati objašnjenje limita ispod.",
  disclaimer:
    "Kalkulator je pomoćno sredstvo, ne poreski savet. Za svoj slučaj proverite sa knjigovođom ili Poreskom upravom.",
};
