import type { LandingContent } from "./types";

// Section keys are stable identifiers used by the page; the words around them may change.
// Copy marked [NACRT] is a draft placeholder for the final Serbian copy.

export const landing: LandingContent = {
  hook: "Fakturišite i uvek znajte koliko vam je ostalo do limita.",
  supportingLine:
    "Svaka faktura se odmah računa u oba limita paušalca: 6.000.000 dinara u kalendarskoj godini i 8.000.000 dinara u bilo kojih 365 dana.",
  primaryActionLabel: "Otvori besplatan nalog",
  secondaryActionLabel: "Otvori kalkulator limita",
  signInLabel: "Prijavi se",
  sections: [
    {
      key: "limiti",
      title: "Dva limita, stalno pred vama",
      body:
        "Paušalac ima dva limita prihoda: 6.000.000 dinara u kalendarskoj godini i 8.000.000 dinara u bilo kojih 365 uzastopnih dana. Drugi limit se pomera sa kalendarom, pa ga je u tabeli najteže pratiti.\n\nAplikacija prati oba limita i odvojeno prikazuje plaćene, poslate i fakture u nacrtu. Prihod koji niste fakturisali u aplikaciji možete uneti ručno.",
      items: [],
    },
    {
      key: "faktura",
      title: "Faktura pomera oba limita",
      body:
        "Kada izdate fakturu, iznos se odmah računa i u godišnji i u limit od 365 dana. Pre nego što pošaljete sledeću fakturu, vidite koliko još smete da fakturišete.",
      items: [],
    },
    {
      key: "funkcije",
      title: "Šta dobijate",
      body: "",
      items: [
        {
          title: "Domaće i inostrane fakture",
          text: "Fakture u dinarima i u evrima ili dolarima, u tri PDF dizajna, sa vašim logom i sopstvenim formatom broja.",
        },
        {
          title: "Oba limita",
          text: "Godišnji limit od 6 miliona i limit od 8 miliona u 365 dana, sa plaćenim, poslatim i nacrtima odvojeno.",
        },
        {
          title: "KPO knjiga",
          text: "Knjiga o ostvarenom prometu iz vaših faktura, za izvoz u PDF i CSV.",
        },
        {
          title: "IPS QR kod",
          text: "QR kod za plaćanje na dinarskim fakturama.",
        },
        {
          title: "Slanje emailom",
          text: "Faktura stiže klijentu emailom sa PDF-om u prilogu, odmah ili u zakazano vreme.",
        },
        {
          title: "Klijenti",
          text: "Imenik klijenata, da podatke ne kucate za svaku fakturu.",
        },
      ],
    },
    {
      key: "sef",
      title: "SEF samo kad vam treba",
      body:
        "Sistem eFaktura je za paušalce obavezan samo ako su u sistemu PDV-a ili fakturišu javnom sektoru. Na Pro planu aplikacija izvozi fakturu kao SEF XML, koji uvozite u SEF. Direktno slanje na SEF je u planu.",
      items: [],
    },
    {
      key: "u-planu",
      title: "U planu",
      body:
        "[NACRT] Ovo još ne postoji u aplikaciji. Radimo na tome i objavićemo kada bude spremno.",
      items: [
        { title: "Uplate i delimične uplate", text: "" },
        { title: "Promet po klijentu", text: "Sa upozorenjem za test samostalnosti (70%)." },
        { title: "Izrada fakture korak po korak", text: "" },
        { title: "Podsetnici klijentima za plaćanje", text: "" },
        { title: "Slanje fakture direktno na SEF", text: "" },
        { title: "MCP server za Claude", text: "" },
      ],
    },
    {
      key: "kontakt",
      title: "Pišite nam",
      body: "Imate pitanje o aplikaciji, limitima ili Pro planu? Pišite nam i odgovorićemo emailom.",
      items: [],
    },
    {
      key: "zavrsni-poziv",
      title: "Počnite sa besplatnim nalogom",
      body:
        "Starter plan je besplatan, bez kartice i bez ograničenja broja faktura. Pro uzimate samo ako vam zatreba.",
      items: [],
    },
  ],
};
