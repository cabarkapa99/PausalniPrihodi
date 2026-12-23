import type { LandingContent } from "./types";

// Home page copy. Section keys are stable identifiers the page uses to place each section; the
// words around them may change. Every product claim here is checked against the app (see the copy
// deck's claims check, 23 December 2026). The limits follow the owner's decisions of that day:
// issued invoices count by issue date, and the 8,000,000 RSD limit counts domestic turnover only.

export const landing: LandingContent = {
  hook: "Fakture za paušalce, limit pred očima",
  supportingLine:
    "Izdajte domaće i inostrane fakture i pratite zbir za oba limita: 6.000.000 RSD u kalendarskoj godini i 8.000.000 RSD u 365 dana.",
  primaryActionLabel: "Otvori besplatan nalog",
  primaryActionNote: "Bez platne kartice.",
  secondaryActionLabel: "Izračunaj svoj limit",
  signInLabel: "Prijavi se",
  shareTitle: "Fakture za paušalce, limit pred očima",
  shareDescription:
    "Aplikacija za fakture paušalaca. Uz fakture vidite koliko ste iskoristili od 6.000.000 i 8.000.000 RSD. Besplatan plan, Pro 3 € mesečno.",
  sections: [
    {
      key: "faktura",
      title: "Faktura koju šaljete klijentu",
      body:
        "Domaća faktura je na srpskom, a međunarodna na engleskom, sa IBAN-om i SWIFT kodom vaše banke. Iznos može biti u dinarima, evrima ili dolarima.\n\nNa fakturi su vaši i klijentovi podaci (naziv, adresa, PIB, matični broj), stavke, rok plaćanja, period usluge i napomena o PDV-u koju sami upišete. Fakturu iz aplikacije šaljete klijentu emailom, sa PDF-om u prilogu, odmah ili u vreme koje zakažete.",
      items: [
        {
          title: "Tri izgleda",
          text: "Klasičan, Moderan i Minimalan. Isti podaci, drugačiji izgled, sa vašim logom i bojama.",
        },
        {
          title: "Vaša numeracija",
          text: "Format broja birate sami, na primer 01/2026 ili INV-000001.",
        },
        {
          title: "NBS IPS QR kod",
          text: "Na dinarskoj fakturi može da stoji IPS QR kod: klijent ga skenira u mobilnom bankarstvu i plaća bez prepisivanja računa.",
        },
        {
          title: "Slanje emailom",
          text: "PDF ide u prilogu poruke koju sami napišete. Slanje možete zakazati za kasnije.",
        },
      ],
      linkLabel: "",
      linkHref: "",
    },
    {
      key: "limiti",
      title: "Dva limita, dva perioda",
      body:
        "Paušalac prati dva limita. Aplikacija oba zbira računa po datumu izdavanja fakture, a u limit od 8.000.000 RSD ulaze fakture domaćim klijentima, ne i inostranim firmama.",
      items: [
        {
          title: "6.000.000 RSD u kalendarskoj godini",
          text: "Ulaze i domaće i inostrane fakture. Ako limit pređete, Poreska uprava rešenjem određuje od kada vodite poslovne knjige.",
        },
        {
          title: "8.000.000 RSD u bilo kojih 12 meseci zaredom",
          text: "Prag za ulazak u sistem PDV-a. Pomera se sa svakim danom, pa se može preći i kada je godišnji zbir ispod 6.000.000. Usluge inostranim firmama po pravilu ne ulaze.",
        },
      ],
      linkLabel: "Kako se limiti računaju",
      linkHref: "/vodici/limiti-za-pausalce",
    },
    {
      key: "kpo",
      title: "KPO knjiga iz vaših faktura",
      body:
        "Paušalac vodi jednu poslovnu knjigu: knjigu o ostvarenom prometu (KPO). Aplikacija je sastavlja iz vaših faktura i ručno unetih prihoda, za godinu koju izaberete, na obrascu KPO sa kolonama za proizvode i usluge. Izvozite je kao PDF za štampu ili kao CSV za Excel. U zaglavlje idu PIB, naziv i sedište, šifra poreskog obveznika i šifra delatnosti iz vaših podešavanja.\n\nDanas u knjigu ulaze fakture označene kao plaćene, po datumu plaćanja.",
      items: [],
      linkLabel: "Šta se upisuje u KPO",
      linkHref: "/vodici/kpo-knjiga",
    },
    {
      key: "inostrani",
      title: "Inostrani klijenti",
      body:
        "Za inostranog klijenta izdajete međunarodnu fakturu na engleskom, u EUR ili USD, sa IBAN-om, SWIFT kodom i adresom banke. Kurs prema dinaru upisujete sami, na fakturi; aplikacija ga ne preuzima od Narodne banke Srbije. Po tom kursu iznos ulazi u limit od 6.000.000 RSD i u KPO knjigu. Fakture inostranim firmama ne ulaze u zbir za limit od 8.000.000 RSD.",
      items: [
        {
          title: "Koji kurs",
          text: "Zakon o poreskom postupku traži srednji kurs NBS na dan kada je transakcija obavljena. Kursnu listu nađete na nbs.rs.",
        },
      ],
      linkLabel: "",
      linkHref: "",
    },
    {
      key: "planovi",
      title: "Besplatan plan i Pro",
      body:
        "Besplatan (Starter) plan nema ograničenje broja faktura ni klijenata i uključuje oba limita, KPO izvoz i IPS QR kod. PDF fakture na besplatnom planu nose mali natpis pausalni-prihodi.com. Pro za 3 € mesečno ili 29 € godišnje dodaje mesečne ponavljajuće fakture, SEF XML izvoz, API za integracije i PDF bez natpisa.",
      items: [],
      linkLabel: "Uporedite planove",
      linkHref: "/cene",
    },
    {
      key: "sef",
      title: "SEF samo kada vam treba",
      body:
        "Sistem elektronskih faktura (SEF) obavezan je za obveznike PDV-a i za javni sektor. Paušalac koji nije u sistemu PDV-a i ne fakturiše javnom sektoru ne mora da ga koristi: faktura klijentu ide emailom ili na papiru. Ako fakturišete školi, opštini ili javnom preduzeću, registrujete se na SEF kao dobrovoljni korisnik. Na Pro planu aplikacija pravi XML datoteku za domaću fakturu u dinarima, koju zatim sami učitate na efaktura.gov.rs. Aplikacija ne šalje fakture na SEF.",
      items: [],
      linkLabel: "SEF i paušalci",
      linkHref: "/vodici/sef-za-pausalce",
    },
    {
      key: "u-pripremi",
      title: "U pripremi",
      body: "Ovo pravimo. Nijedna od ovih funkcija danas nije u aplikaciji i nema obećan datum.",
      items: [
        { title: "Evidencija uplata, i kada je faktura plaćena u delovima.", text: "" },
        { title: "Zbir po klijentu, sa upozorenjem kada jedan klijent dođe do 70% vaših prihoda.", text: "" },
        { title: "Izrada fakture korak po korak.", text: "" },
        { title: "Podsetnici klijentima za plaćanje.", text: "" },
        { title: "Slanje faktura na SEF iz aplikacije.", text: "" },
        {
          title:
            "Rad sa aplikacijom iz Claude-a i drugih AI asistenata (MCP server), na Pro planu: klijenti, nacrti faktura, uplate i stanje limita.",
          text: "",
        },
      ],
      linkLabel: "",
      linkHref: "",
    },
    {
      key: "kontakt",
      title: "Pišite nam",
      body: "Imate pitanje o aplikaciji, limitima ili Pro planu? Pišite nam i odgovorićemo emailom.",
      items: [],
      linkLabel: "",
      linkHref: "",
    },
    {
      key: "zavrsni-poziv",
      title: "Izdajte prvu fakturu",
      body: "Besplatan nalog otvarate bez platne kartice. Pro možete uključiti kasnije, iz aplikacije.",
      items: [],
      linkLabel: "",
      linkHref: "",
    },
  ],
};
