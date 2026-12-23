import type { GuideMeta } from "../types";

// Guides: metadata here, body in `<slug>.md` next to this file (Markdown: headings, lists, tables,
// links, bold, italic). The page renders the title, so the body starts below it.
// Every guide stays unpublished (`published: false`: hidden on the live site, shown in development)
// until the owner has reviewed its legal content.

export const guides: GuideMeta[] = [
  {
    slug: "limiti-za-pausalce",
    title: "Limiti za paušalce: 6.000.000 i 8.000.000 dinara",
    summary: "Šta ulazi u limit od 6.000.000 dinara u godini, kako se računa prag od 8.000.000 dinara za PDV i šta sledi kada se jedan od njih pređe.",
    lastModified: "2026-12-23",
    published: false,
    sources: [
      {
        title: "Zakon o porezu na dohodak građana, prečišćen tekst (Paragraf, zaključno sa Sl. glasnikom RS 80/2026), čl. 33a, 40, 42 i 43",
        url: "https://www.paragraf.rs/propisi/zakon_o_porezu_na_dohodak_gradjana.html"
      },
      {
        title: "Zakon o porezu na dodatu vrednost, prečišćen tekst (Paragraf, zaključno sa Sl. glasnikom RS 80/2026), čl. 12, 24, 28, 33 i 38",
        url: "https://www.paragraf.rs/propisi/zakon_o_porezu_na_dodatu_vrednost.html"
      },
      {
        title: "Zakon o izmenama i dopunama Zakona o porezu na dodatu vrednost, Sl. glasnik RS 80/2026 (Paragraf)",
        url: "https://www.paragraf.rs/izmene_i_dopune/31082026-zakon-o-izmenama-i-dopunama-zakona-o-porezu-na-dodatu-vrednost.html"
      },
      {
        title: "Poreska uprava: Tax bulletins for natural persons who are self-employed (objavljeno 30. 6. 2025)",
        url: "https://www.purs.gov.rs/upload/media/2025/6/30/759981/Tax_bulletins_for_natural_persons_who_are_self_-_employed.pdf"
      },
      {
        title: "Paragraf: Kako se računa limit od 6 miliona dinara za paušalce (preneto iz Biznisa i finansija, 27. 1. 2026)",
        url: "https://www.paragraf.rs/dnevne-vesti/290126/290126-vest11.html"
      },
      {
        title: "Paragraf: Prelazak preduzetnika sa paušalnog oporezivanja na oporezivanje po stvarno ostvarenom prihodu (ažurirano 10. 12. 2026)",
        url: "https://www.paragraf.rs/baza-znanja/pravo/prelazak-sa-pausalnog-oporezivanja-na-oporezivanje-po-stvarno-ostvarenom-prihodu.html"
      },
      {
        title: "Pravni portal: Novine od januara 2027. godine kod poreza na dohodak građana",
        url: "https://www.pravniportal.com/novine-od-januara-2027-godine-kod-poreza-na-dohodak-gradana-olaksice-neoporezivi-iznos-pausalci/"
      },
      {
        title: "Zakon o poreskom postupku i poreskoj administraciji (Paragraf), čl. 32",
        url: "https://www.paragraf.rs/propisi/zakon_o_poreskom_postupku_i_poreskoj_administraciji.html"
      }
    ]
  },
  {
    slug: "kpo-knjiga",
    title: "KPO knjiga za paušalce: ko je vodi, šta se upisuje i kada",
    summary: "Knjiga o ostvarenom prometu je jedina poslovna knjiga paušalca. Šta se u nju upisuje, kojim redom, po kom kursu i u kom obliku se vodi.",
    lastModified: "2026-12-23",
    published: false,
    sources: [
      {
        title: "Zakon o porezu na dohodak građana, prečišćen tekst (Paragraf, zaključno sa Sl. glasnikom RS 80/2026), čl. 43",
        url: "https://www.paragraf.rs/propisi/zakon_o_porezu_na_dohodak_gradjana.html"
      },
      {
        title: "Pravilnik o poslovnim knjigama i iskazivanju finansijskog rezultata po sistemu prostog knjigovodstva, Sl. glasnik RS 140/2004 i 44/2018 (Paragraf), čl. 3, 4 i 7",
        url: "https://www.paragraf.rs/propisi/pravilnik-o-poslovnim-knjigama-finansijski-rezultat-po-sistemu-prostog-knjigovodstva.html"
      },
      {
        title: "Paragraf: Kako se računa limit od 6 miliona dinara za paušalce (preneto iz Biznisa i finansija, 27. 1. 2026)",
        url: "https://www.paragraf.rs/dnevne-vesti/290126/290126-vest11.html"
      },
      {
        title: "Zakon o poreskom postupku i poreskoj administraciji (Paragraf), čl. 32",
        url: "https://www.paragraf.rs/propisi/zakon_o_poreskom_postupku_i_poreskoj_administraciji.html"
      },
      {
        title: "Poreska uprava: Tax bulletins for natural persons who are self-employed (objavljeno 30. 6. 2025)",
        url: "https://www.purs.gov.rs/upload/media/2025/6/30/759981/Tax_bulletins_for_natural_persons_who_are_self_-_employed.pdf"
      }
    ]
  },
  {
    slug: "test-samostalnosti",
    title: "Test samostalnosti: devet kriterijuma i pravilo od 70%",
    summary: "Kada se prihod paušalca od jednog klijenta oporezuje kao drugi prihod, kojih je devet kriterijuma i zašto je udeo jednog klijenta od 70% važan.",
    lastModified: "2026-12-23",
    published: false,
    sources: [
      {
        title: "Zakon o porezu na dohodak građana, prečišćen tekst (Paragraf, zaključno sa Sl. glasnikom RS 80/2026), čl. 40 st. 5, čl. 85 st. 1 tačka 17, čl. 86, čl. 99 i 101",
        url: "https://www.paragraf.rs/propisi/zakon_o_porezu_na_dohodak_gradjana.html"
      },
      {
        title: "Poreska uprava: Tax bulletins for natural persons who are self-employed, poglavlje Independence test (objavljeno 30. 6. 2025)",
        url: "https://www.purs.gov.rs/upload/media/2025/6/30/759981/Tax_bulletins_for_natural_persons_who_are_self_-_employed.pdf"
      }
    ]
  },
  {
    slug: "sef-za-pausalce",
    title: "SEF i paušalci: ko mora da izdaje e-fakture, a ko ne mora",
    summary: "Paušalac van sistema PDV-a nije obavezan korisnik SEF-a. Kada fakturiše javnom sektoru, registruje se kao dobrovoljni korisnik. Šta to znači u praksi.",
    lastModified: "2026-12-23",
    published: false,
    sources: [
      {
        title: "Zakon o elektronskom fakturisanju, prečišćen tekst (Paragraf, Sl. glasnik RS 44/2021 do 80/2026), čl. 1, 2, 3, 5 i 9",
        url: "https://www.paragraf.rs/propisi/zakon-o-elektronskom-fakturisanju.html"
      },
      {
        title: "Sistem e-Faktura: Pitanja i odgovori sa vebinara o novim funkcionalnostima demo okruženja, verzija 3.0 (8. 12. 2022)",
        url: "https://www.efaktura.gov.rs/extfile/sr/1605/Pitanja%20i%20odgovori_vebinar_08122022_c.pdf"
      },
      {
        title: "Sistem e-Faktura: Pitanja i odgovori sa vebinara o zakonskoj obavezi korišćenja SEF-a i registraciji (12. 1. 2023)",
        url: "https://www.efaktura.gov.rs/extfile/sr/1675/Pitanja%20i%20odgovori_vebinar120123.pdf"
      },
      {
        title: "Sistem e-Faktura: Detalji nove verzije 3.5 (12. 2. 2024), opciona XML validacija",
        url: "https://www.efaktura.gov.rs/extfile/sr/2133/SEF_detalji%20nove%20verzije%203.5.pdf"
      },
      {
        title: "Paragraf: SEF je obavezan samo za slanje faktura subjektima javnog sektora i za firme koje su u sistemu PDV-a (preneto iz Biznis.rs, 25. 1. 2023)",
        url: "https://www.paragraf.rs/dnevne-vesti/310123/310123-vest9.html"
      },
      {
        title: "Zakon o porezu na dodatu vrednost, prečišćen tekst (Paragraf), čl. 33 i 38",
        url: "https://www.paragraf.rs/propisi/zakon_o_porezu_na_dodatu_vrednost.html"
      }
    ]
  },
  {
    slug: "sta-mora-da-sadrzi-faktura",
    title: "Šta mora da sadrži faktura paušalca",
    summary: "Podaci koje faktura paušalca treba da ima, zašto na njoj ne sme da stoji PDV, da li su potrebni pečat i potpis i kako se fakturiše inostranom klijentu.",
    lastModified: "2026-12-23",
    published: false,
    sources: [
      {
        title: "Zakon o porezu na dodatu vrednost, prečišćen tekst (Paragraf, zaključno sa Sl. glasnikom RS 80/2026), čl. 33, 42 i 44",
        url: "https://www.paragraf.rs/propisi/zakon_o_porezu_na_dodatu_vrednost.html"
      },
      {
        title: "Paragraf, baza znanja: Da li faktura mora da sadrži potpis i pečat (ažurirano 30. 3. 2026)",
        url: "https://www.paragraf.rs/baza-znanja/knjigovodstvo/da-li-faktura-mora-da-sadrzi-potpis-i-pecat-elektronska-faktura.html"
      },
      {
        title: "Poreska uprava: Tax bulletins for natural persons who are self-employed, poglavlje Issuing of invoices (objavljeno 30. 6. 2025)",
        url: "https://www.purs.gov.rs/upload/media/2025/6/30/759981/Tax_bulletins_for_natural_persons_who_are_self_-_employed.pdf"
      },
      {
        title: "Sistem e-Faktura: Pitanja i odgovori sa vebinara, 8. 12. 2022",
        url: "https://www.efaktura.gov.rs/extfile/sr/1605/Pitanja%20i%20odgovori_vebinar_08122022_c.pdf"
      },
      {
        title: "Zakon o poreskom postupku i poreskoj administraciji (Paragraf), čl. 32",
        url: "https://www.paragraf.rs/propisi/zakon_o_poreskom_postupku_i_poreskoj_administraciji.html"
      },
      {
        title: "Narodna banka Srbije: Generator / Validator NBS IPS QR kôdova, API, smernice",
        url: "https://ips.nbs.rs/PDF/Smernice_Generator_Validator_latinica.pdf"
      }
    ]
  }
];
