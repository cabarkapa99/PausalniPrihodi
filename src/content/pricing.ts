import type { PricingContent } from "./types";

// Prices must match the live Paddle catalogue. The JSON-LD offers on the home page are built from
// these price lines (src/lib/jsonld.ts).

export const pricing: PricingContent = {
  heading: "Cene",
  intro:
    "Starter je besplatan i nije proba: fakture, oba limita, klijenti i KPO knjiga bez ograničenja. Pro dodaje ponavljajuće fakture, SEF XML i PDF bez vodenog žiga.",
  plans: [
    {
      key: "free",
      name: "Starter",
      description: "Besplatno, bez kartice.",
      prices: [{ amount: 0, currency: "EUR", period: "forever", note: "" }],
      features: [
        "Neograničen broj faktura",
        "Domaće fakture u dinarima i inostrane u evrima ili dolarima",
        "Praćenje oba limita (6 i 8 miliona dinara)",
        "Klijenti",
        "KPO knjiga (PDF i CSV)",
        "IPS QR kod na dinarskim fakturama",
        "Slanje fakture emailom",
        "PDF fakture sa vodenim žigom",
      ],
      actionLabel: "Otvori besplatan nalog",
    },
    {
      key: "pro",
      name: "Pro",
      description: "Plaćanje karticom preko Paddle-a.",
      prices: [
        { amount: 3, currency: "EUR", period: "month", note: "" },
        { amount: 29, currency: "EUR", period: "year", note: "dva meseca gratis" },
      ],
      features: [
        "Sve iz Starter plana",
        "Ponavljajuće fakture",
        "SEF XML izvoz",
        "Partnerski API",
        "PDF fakture bez vodenog žiga",
      ],
      actionLabel: "Pređi na Pro",
    },
  ],
  questions: [
    {
      question: "Kako se plaća Pro?",
      answer:
        "Platnom karticom. Naplatu obrađuje Paddle.com kao ovlašćeni prodavac (Merchant of Record): Paddle izdaje račun i njegov naziv se vidi na izvodu kartice.",
    },
    {
      question: "Mogu li da otkažem Pro?",
      answer:
        "Da, u bilo kom trenutku, u aplikaciji (Profil → Pretplata). Pro ostaje aktivan do kraja plaćenog perioda, a zatim nalog prelazi na Starter. Svi podaci ostaju sačuvani.",
    },
    {
      question: "Da li mogu da dobijem novac nazad?",
      answer:
        "Za prvu uplatu u roku od 30 kalendarskih dana, za naplatu obnove u roku od 14 kalendarskih dana. Detalji su u Politici refundacije.",
    },
  ],
};
