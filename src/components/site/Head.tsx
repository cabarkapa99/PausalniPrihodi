import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/logos/logo.png";
import { FlagMark } from "@/components/site/Marks";
import { APP_URL } from "@/lib/site";

export type Place = "home" | "cene" | "kalkulator" | "vodici" | "other";

const LINKS: { place: Place; href: string; label: string }[] = [
  { place: "cene", href: "/cene", label: "Cene" },
  { place: "kalkulator", href: "/kalkulator", label: "Kalkulator" },
  { place: "vodici", href: "/vodici", label: "Vodiči" },
];

/**
 * The head of every page: the monogram in a small white window, and the links set like frame labels
 * on a leader. The current page carries the folded flag.
 */
export function Head({ place, appUrl = APP_URL }: { place: Place; appUrl?: string }) {
  return (
    <header className="head">
      <a className="skip" href="#sadrzaj">
        Preskoči na sadržaj
      </a>
      <div className="leader head__leader" aria-hidden="true" />
      <nav className="head__nav" aria-label="Glavni meni">
        <Link href="/" className="head__home" aria-current={place === "home" ? "page" : undefined}>
          <span className="head__mark">
            <Image src={logo} alt="Paušalni Prihodi, početna strana" width={28} height={30} priority />
          </span>
          {place === "home" ? <FlagMark className="head__flag" /> : null}
        </Link>
        <ul className="head__links">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                className="head__link"
                href={link.href}
                aria-current={place === link.place ? "page" : undefined}
              >
                {place === link.place ? <FlagMark className="head__flag" /> : null}
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <a className="head__link" href={`${appUrl.replace(/\/$/, "")}/sign-in`}>
              Prijava
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
