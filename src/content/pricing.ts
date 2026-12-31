import type { PricingContent } from "./types";

// Pricing (/cene) and the comparison on the home page. Prices must match the live Paddle catalogue;
// the JSON-LD offers on the home page are built from these price lines (src/lib/jsonld.ts).
// Feature lists follow the app's entitlements (packages/shared/src/entitlements.ts).

export const pricing: PricingContent = {
  metaTitle: "Cene: besplatan plan i Pro za 3 € · Paušalni Prihodi",
  metaDescription:
    "Besplatan plan bez ograničenja broja faktura, sa oba limita, KPO izvozom i IPS QR kodom. Pro: 3 € mesečno ili 29 € godišnje, karticom.",
  heading: "Cene",
  intro:
    "Dva plana. Besplatan plan nema rok trajanja ni ograničenje broja faktura. Pro košta 3 € mesečno ili 29 € godišnje i dodaje ponavljajuće fakture, SEF XML izvoz, API i PDF bez natpisa.",
  plans: [
    {
      key: "free",
      name: "Besplatan plan",
      subtitle: "U aplikaciji: Starter",
      description:
        "Sve što vam treba za fakture i limite. PDF fakture nose mali natpis pausalni-prihodi.com.",
      prices: [{ amount: 0, currency: "EUR", period: "forever", note: "" }],
      features: [
        "Domaće fakture u dinarima i međunarodne u EUR i USD, bez ograničenja broja",
        "Klijenti, bez ograničenja broja",
        "Tri izgleda PDF fakture (Klasičan, Moderan, Minimalan), sa vašim logom i bojama",
        "Numeracija faktura u formatu koji sami izaberete",
        "Slanje fakture emailom sa PDF-om u prilogu, odmah ili zakazano",
        "Praćenje limita od 6.000.000 RSD u godini i 8.000.000 RSD u 365 dana",
        "Ručni unos prihoda koje niste fakturisali kroz aplikaciju",
        "KPO knjiga: izvoz u PDF i CSV",
        "NBS IPS QR kod na fakturama u dinarima",
        "Interfejs na srpskom i engleskom",
        "PDF fakture nose mali natpis pausalni-prihodi.com",
      ],
      actionLabel: "Otvori besplatan nalog",
    },
    {
      key: "pro",
      name: "Pro",
      subtitle: "",
      description: "Za one koji fakturišu iste klijente svakog meseca ili im treba SEF XML.",
      prices: [
        { amount: 3, currency: "EUR", period: "month", note: "" },
        { amount: 29, currency: "EUR", period: "year", note: "7 € manje nego 12 mesečnih uplata" },
      ],
      features: [
        "Sve iz besplatnog plana",
        "Ponavljajuće fakture po mesečnom rasporedu: aplikacija ih šalje emailom ili pravi kao nacrt, kako izaberete",
        "SEF XML izvoz domaćih faktura u dinarima, za ručno učitavanje na efaktura.gov.rs",
        "API za integracije, sa API ključevima koje sami pravite i povlačite",
        "PDF fakture bez natpisa pausalni-prihodi.com",
        "U pripremi: MCP server, za rad sa aplikacijom iz Claude-a i drugih AI asistenata (klijenti, nacrti faktura, uplate, stanje limita)",
      ],
      actionLabel: "Pređi na Pro",
    },
  ],
  comparison: [
    { label: "Cena", free: "0 €", pro: "3 € mesečno ili 29 € godišnje" },
    { label: "Fakture i klijenti", free: "Bez ograničenja", pro: "Bez ograničenja" },
    { label: "Limiti, KPO, IPS QR", free: "Da", pro: "Da" },
    { label: "Ponavljajuće fakture", free: "Ne", pro: "Da, mesečno" },
    { label: "SEF XML izvoz", free: "Ne", pro: "Da" },
    { label: "API za integracije", free: "Ne", pro: "Da" },
    { label: "MCP server za AI asistente", free: "Ne", pro: "U pripremi" },
    { label: "Natpis na PDF-u", free: "pausalni-prihodi.com", pro: "Bez natpisa" },
  ],
  footnote:
    "Aplikacija ne šalje fakture na SEF. Slanje na SEF i MCP server su u pripremi, bez obećanog datuma; MCP server će biti deo Pro plana.",
  explanation: [
    {
      title: "Kako se plaća",
      body:
        "Pro plaćate platnom karticom. Naplatu obrađuje Paddle.com kao ovlašćeni prodavac (Merchant of Record): Paddle vam izdaje račun za kupovinu i njegov naziv stoji na izvodu kartice. Pretplata se obnavlja automatski, mesečno ili godišnje, dok je ne otkažete.",
    },
    {
      title: "Kako se otkazuje",
      body:
        "U aplikaciji otvorite Profil → Pretplata i izaberite „Pređi na Starter”, pa potvrdite. Pro ostaje aktivan do kraja plaćenog perioda; na istom mestu piše do kog datuma, a novih naplata nema. Dok period traje, otkazivanje poništavate dugmetom „Zadrži Pro”.",
    },
    {
      title: "Šta se dešava posle",
      body:
        "Nalog prelazi na besplatan plan, a fakture, klijenti i prihodi ostaju u njemu. Ponavljajući šabloni se pauziraju i sami se nastavljaju ako ponovo pređete na Pro. Nove PDF fakture ponovo nose natpis pausalni-prihodi.com, a SEF XML izvoz i API ključevi prestaju da rade.",
    },
    {
      title: "Povraćaj novca",
      body:
        "Povraćaj možete tražiti u roku od 30 dana od prve uplate i u roku od 14 dana od svake obnove pretplate; uslovi su u [Politici refundacije](/refund).",
    },
  ],
  questions: [
    {
      question: "Da li mi treba platna kartica za besplatan plan?",
      answer:
        "Ne. Besplatan nalog otvarate samo sa emailom ili Google nalogom. Kartica vam treba tek kada pređete na Pro.",
    },
    {
      question: "Da li dobijam račun za pretplatu?",
      answer:
        "Da. Pro naplaćuje Paddle.com kao ovlašćeni prodavac (Merchant of Record) i on vam izdaje račun za svaku uplatu. Zato na izvodu kartice piše Paddle, a ne naziv aplikacije.",
    },
    {
      question: "Šta ako naplata ne prođe?",
      answer:
        "Paddle pokušava ponovo da naplati, a dok pokušaji traju, Pro ostaje aktivan. Ako se pretplata na kraju otkaže, nalog prelazi na besplatan plan i svi podaci ostaju u njemu.",
    },
    {
      question: "Šta ostaje kada otkažem Pro?",
      answer:
        "Sve: fakture, klijenti, prihodi i KPO knjiga. Ponavljajući šabloni se pauziraju, nove PDF fakture ponovo nose natpis pausalni-prihodi.com, a SEF XML izvoz i API ključevi prestaju da rade. Kada se vratite na Pro, pauzirani šabloni se sami nastavljaju.",
    },
    {
      question: "Mogu li da dobijem novac nazad?",
      answer:
        "Možete, u roku od 30 dana od prve uplate i 14 dana od svake obnove. Pišite na podrska@pausalni-prihodi.com sa email adresom naloga i datumom uplate; povraćaj obrađuje Paddle, na karticu kojom ste platili. Detalji su u Politici refundacije.",
    },
  ],
};
