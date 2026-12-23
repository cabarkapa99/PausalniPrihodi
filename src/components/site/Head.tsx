import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/logos/logo.png";
import { APP_URL } from "@/lib/site";

export type Place = "home" | "cene" | "kalkulator" | "vodici" | "other";

const LINKS: { place: Place; href: string; label: string }[] = [
  { place: "cene", href: "/cene", label: "Cene" },
  { place: "kalkulator", href: "/kalkulator", label: "Kalkulator" },
  { place: "vodici", href: "/vodici", label: "Vodiči" },
];

/** The head of every page: the mark and the name, three links, sign-in and the way to an account. */
export function Head({ place, appUrl = APP_URL }: { place: Place; appUrl?: string }) {
  const app = appUrl.replace(/\/$/, "");
  return (
    <header className="head">
      <a className="skip" href="#sadrzaj">
        Preskoči na sadržaj
      </a>
      <nav className="head__nav wrap" aria-label="Glavni meni">
        <Link href="/" className="brand" aria-current={place === "home" ? "page" : undefined}>
          <span className="brand__mark">
            <Image src={logo} alt="" width={20} height={21} priority />
          </span>
          <span className="brand__name">Paušalni Prihodi</span>
          <span className="sr-only">, početna strana</span>
        </Link>
        <ul className="head__links">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link className="head__link" href={link.href} aria-current={place === link.place ? "page" : undefined}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="head__side">
          <a className="head__link" href={`${app}/sign-in`}>
            Prijava
          </a>
          <a className="btn btn--primary btn--small head__cta" href={`${app}/sign-up`}>
            Otvori nalog
          </a>
        </div>
      </nav>
    </header>
  );
}
