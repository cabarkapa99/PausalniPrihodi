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

/**
 * The head of every page: a bar that floats over the top of the page, with the mark and the name,
 * three links, sign-in and the way to an account. The page it belongs to stands in a capsule of its
 * own.
 */
export function Head({ place, appUrl = APP_URL }: { place: Place; appUrl?: string }) {
  const app = appUrl.replace(/\/$/, "");
  return (
    <header className="head">
      <a className="skip" href="#sadrzaj">
        Preskoči na sadržaj
      </a>
      <nav className="pill" aria-label="Glavni meni">
        <Link href="/" className="pill__brand" aria-current={place === "home" ? "page" : undefined}>
          <span className="pill__mark">
            <Image src={logo} alt="" width={18} height={19} priority />
          </span>
          <span className="pill__name">Paušalni Prihodi</span>
          <span className="sr-only">, početna strana</span>
        </Link>
        {LINKS.map((link) => (
          <Link key={link.href} className="pill__link" href={link.href} aria-current={place === link.place ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
        <a className="pill__link pill__signin" href={`${app}/sign-in`}>
          Prijava
        </a>
        <a className="pill__link pill__cta" href={`${app}/sign-up`}>
          Otvori nalog
        </a>
      </nav>
    </header>
  );
}
