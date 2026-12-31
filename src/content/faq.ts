import type { FaqContent } from "./types";

// Questions on the home page, and the FAQPage structured data built from them.

export const faq: FaqContent = {
  heading: "Pitanja",
  items: [
    {
      question: "Koliko košta aplikacija?",
      answer:
        "Besplatan (Starter) plan je besplatan bez roka trajanja: fakture i klijenti bez ograničenja broja, oba limita, KPO izvoz i IPS QR kod. PDF fakture na besplatnom planu nose mali natpis pausalni-prihodi.com. Pro košta 3 € mesečno ili 29 € godišnje, plaća se karticom i dodaje ponavljajuće fakture, SEF XML izvoz, API za integracije i PDF bez natpisa.",
    },
    {
      question: "Kako aplikacija računa limite?",
      answer:
        "Po datumu izdavanja fakture. Limit od 6.000.000 RSD računa za tekuću kalendarsku godinu, sa fakturama u evrima i dolarima preračunatim po kursu koji ste upisali. Limit od 8.000.000 RSD računa za poslednjih 365 dana, za fakture domaćim klijentima; fakture inostranim firmama u njega ne ulaze. U iskorišćeno ulaze izdate fakture, poslate i plaćene, i ručno uneti prihodi, a nacrti stoje pored njih kao projekcija.",
    },
    {
      question: "Da li aplikacija sama preuzima kurs NBS?",
      answer:
        "Ne. Kurs prema dinaru upisujete sami na fakturi u EUR ili USD. Po tom kursu aplikacija preračunava iznos za limit od 6.000.000 RSD i za KPO knjigu. Zakon o poreskom postupku traži srednji kurs NBS na dan kada je transakcija obavljena.",
    },
    {
      question: "Da li dobijam upozorenje kada se približim limitu?",
      answer:
        "Aplikacija ne šalje obaveštenja. Na stranici Prihodi iznos postaje žut kada pređe 80% limita, a kada pređe limit, pored njega piše „Prekoračeno!”.",
    },
    {
      question: "Da li moram da koristim SEF?",
      answer:
        "Ako niste u sistemu PDV-a i ne fakturišete javnom sektoru, ne morate. Kada fakturišete javnom sektoru, registrujete se na SEF kao dobrovoljni korisnik. Na Pro planu aplikacija pravi XML datoteku za domaću fakturu u dinarima, koju sami učitate na SEF; aplikacija ne šalje fakture na SEF.",
    },
    {
      question: "Da li aplikacija vodi KPO knjigu?",
      answer:
        "Sastavlja je iz vaših faktura i ručno unetih prihoda: izaberete godinu i izvezete knjigu kao PDF na obrascu KPO ili kao CSV za Excel. U knjigu ulaze fakture označene kao plaćene, po datumu plaćanja. Prihode koje ste naplatili mimo aplikacije unesite ručno, da bi knjiga bila potpuna.",
    },
    {
      question: "Mogu li da pošaljem fakturu klijentu iz aplikacije?",
      answer:
        "Da. Faktura ide emailom, sa PDF-om u prilogu i porukom koju sami napišete. Slanje nove fakture možete zakazati za kasnije. Email stiže sa adrese aplikacije, a u poruci piše naziv vaše firme.",
    },
    {
      question: "Kako otkazujem Pro?",
      answer:
        "U aplikaciji otvorite Profil → Pretplata i izaberite „Pređi na Starter”. Pro ostaje aktivan do kraja plaćenog perioda, a zatim nalog prelazi na besplatan plan. Do tada otkazivanje poništavate dugmetom „Zadrži Pro”. Svi podaci ostaju u nalogu.",
    },
  ],
};
