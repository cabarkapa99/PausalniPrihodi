import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/logos/logo.png";
import type { Site } from "@/lib/content";

const PAGES = [
  { href: "/cene", label: "Cene" },
  { href: "/kalkulator", label: "Kalkulator" },
  { href: "/vodici", label: "Vodiči" },
];

const LEGAL = [
  { href: "/terms", label: "Uslovi korišćenja" },
  { href: "/privacy", label: "Politika privatnosti" },
  { href: "/cookies", label: "Politika kolačića" },
  { href: "/refund", label: "Politika refundacije" },
];

/** The operator's line, from site settings; parts that are empty are left out, and so is the line. */
function operatorLine(site: Site): string {
  const { legalName, address, pib, registrationNumber } = site.operator;
  if (!legalName) return "";
  const ids = [pib ? `PIB ${pib}` : "", registrationNumber ? `matični broj ${registrationNumber}` : ""]
    .filter(Boolean)
    .join(", ");
  return `${site.siteName} je usluga kompanije ${legalName}${address ? `, ${address}` : ""}.${ids ? ` ${ids.charAt(0).toUpperCase()}${ids.slice(1)}.` : ""}`;
}

export function Footer({ site }: { site: Site }) {
  const operator = operatorLine(site);
  const year = new Date().getFullYear();
  return (
    <footer className="foot">
      <div className="foot__grid wrap">
        <div className="foot__brand">
          <Link href="/" className="brand">
            <span className="brand__mark">
              <Image src={logo} alt="" width={20} height={21} />
            </span>
            <span>{site.siteName}</span>
          </Link>
        </div>
        <nav aria-label="Strane">
          <p className="foot__head">Sajt</p>
          <ul className="foot__list">
            {PAGES.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            </li>
          </ul>
        </nav>
        <nav aria-label="Pravne strane">
          <p className="foot__head">Pravno</p>
          <ul className="foot__list">
            {LEGAL.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="foot__notes">
          {operator ? <p>{operator}</p> : null}
          {site.paymentsLine ? <p>{site.paymentsLine}</p> : null}
          {site.contentNote ? <p>{site.contentNote}</p> : null}
          {site.copyrightHolder ? (
            <p>
              © {year} {site.copyrightHolder}
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
