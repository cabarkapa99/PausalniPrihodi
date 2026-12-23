import type { FaqContent } from "./types";

export const faq: FaqContent = {
  heading: "Česta pitanja",
  items: [
    {
      question: "Da li je Paušalni Prihodi besplatan?",
      answer:
        "Da. Starter plan je besplatan: neograničen broj faktura, praćenje oba limita, klijenti, KPO knjiga i IPS QR kod; PDF fakture nose vodeni žig. Pro plan košta 3 € mesečno ili 29 € godišnje, plaća se karticom i dodaje ponavljajuće fakture, SEF XML izvoz, partnerski API i PDF fakture bez vodenog žiga.",
    },
    {
      question: "Ko može da koristi aplikaciju?",
      answer:
        "Paušalno oporezovani preduzetnici u Srbiji: programeri, dizajneri, konsultanti, zanatlije i svi drugi koji izdaju fakture domaćim ili stranim klijentima.",
    },
    {
      question: "Kako funkcioniše praćenje limita?",
      answer:
        "Svaka faktura se računa u oba limita: 6.000.000 dinara u kalendarskoj godini i 8.000.000 dinara u bilo kojih 365 uzastopnih dana. Plaćene, poslate i fakture u nacrtu vidite odvojeno, a prihod van aplikacije možete uneti ručno.",
    },
    {
      question: "Da li mogu da izdajem fakture inostranim klijentima?",
      answer:
        "Da. Pored domaćih faktura u dinarima izdajete i inostrane fakture u evrima ili dolarima.",
    },
    {
      question: "Da li aplikacija šalje fakture na SEF?",
      answer:
        "Ne direktno. Na Pro planu fakturu izvozite kao SEF XML i uvozite je u Sistem eFaktura. Direktno slanje na SEF je u planu. Paušalcu je SEF obavezan samo ako je u sistemu PDV-a ili fakturiše javnom sektoru.",
    },
    {
      question: "Mogu li da otkažem Pro plan u bilo kom trenutku?",
      answer:
        "Da. Otkazujete u aplikaciji; Pro ostaje aktivan do kraja plaćenog perioda, a zatim se nalog vraća na Starter. Svi podaci ostaju sačuvani. Uslovi povraćaja novca su u Politici refundacije.",
    },
  ],
};
