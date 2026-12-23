import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/logos/logo.png";
import type { Site } from "@/lib/content";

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
      <div className="leader" aria-hidden="true" />
      <div className="foot__bench bench">
        <div className="foot__brand">
          <span className="head__mark">
            <Image src={logo} alt="" width={28} height={30} />
          </span>
          <span className="foot__name">{site.siteName}</span>
        </div>
        <p className="foot__support">
          <span className="label">Podrška</span>
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
        </p>
        <nav className="foot__legal" aria-label="Pravne strane">
          <ul>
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
