import { addDays, addMonths, monthEnd, type CalendarDate } from "@/lib/limits";
import { formatCalendarDate } from "@/lib/dates";
import { formatAmount } from "@/lib/money";

// One domestic invoice, built in HTML after the app's "Minimal" PDF design, with invented data and
// the corrected wording: no VAT rows for an issuer outside VAT (one total and the VAT note), the
// QR code labelled "NBS IPS QR". The QR here is a drawn placeholder, not a payable code.

const ITEMS = [
  { description: "Izrada veb-sajta, faza 2", unit: "sat", quantity: 40, price: 4_500 },
  { description: "Održavanje servera", unit: "mesec", quantity: 1, price: 20_000 },
];

/** A fixed, QR-like pattern: three finder squares and deterministic modules. It does not scan. */
function placeholderPath(size = 25) {
  let seed = 53;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  const finder = (ox: number, oy: number) =>
    `M${ox} ${oy}h7v7h-7zM${ox + 1} ${oy + 1}v5h5v-5zM${ox + 2} ${oy + 2}h3v3h-3z`;
  let d = finder(0, 0) + finder(size - 7, 0) + finder(0, size - 7);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inFinder(x, y)) continue;
      if (random() > 0.52) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

const QR_PATH = placeholderPath();

export function InvoiceSample({ referenceDate, tag }: { referenceDate: CalendarDate; tag: string }) {
  // Dated last month, so the example never lies in the future.
  const month = addMonths(referenceDate.slice(0, 7), -1);
  const issued = monthEnd(month);
  const due = addDays(issued, 15);
  const number = `${String(Number(month.slice(5, 7))).padStart(2, "0")}/${month.slice(0, 4)}`;
  const total = ITEMS.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const money = (value: number) => `${formatAmount(value, { paras: "always" })} RSD`;

  return (
    <figure className="invoice" lang="sr-Latn">
      <span className="invoice__tag">{tag}</span>
      <div className="invoice__page" aria-label={`Primer fakture broj ${number}, izmišljeni podaci`} role="group">
        <div className="invoice__top">
          <div className="invoice__brand">Studio Primer PR</div>
          <div className="invoice__doc">
            <div className="invoice__k">Faktura</div>
            <div className="invoice__num">BR. {number}</div>
          </div>
        </div>

        <dl className="invoice__meta">
          <div>
            <dt>Datum</dt>
            <dd>{formatCalendarDate(issued)}</dd>
          </div>
          <div>
            <dt>Rok plaćanja</dt>
            <dd>{formatCalendarDate(due)}</dd>
          </div>
          <div>
            <dt>Period</dt>
            <dd>
              {formatCalendarDate(`${month}-01`)} – {formatCalendarDate(issued)}
            </dd>
          </div>
        </dl>

        <div className="invoice__parties">
          <div>
            <div className="invoice__k">Izdavalac</div>
            <p>
              Studio Primer PR
              <br />
              Ulica primera 12
              <br />
              Beograd 11000, Srbija
              <br />
              PIB: 123456789
              <br />
              Matični broj: 12345678
            </p>
          </div>
          <div>
            <div className="invoice__k">Primalac</div>
            <p>
              Firma Test d.o.o.
              <br />
              Probna 5
              <br />
              Novi Sad 21000, Srbija
              <br />
              PIB: 987654321
              <br />
              Mat. br: 87654321
            </p>
          </div>
        </div>

        <table className="invoice__items">
          <thead>
            <tr>
              <th scope="col">Opis</th>
              <th scope="col">Jedinica</th>
              <th scope="col">Količina</th>
              <th scope="col">Cena</th>
              <th scope="col">Iznos</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => (
              <tr key={item.description}>
                <td>{item.description}</td>
                <td>{item.unit}</td>
                <td>{formatAmount(item.quantity, { paras: "always" })}</td>
                <td>{money(item.price)}</td>
                <td>{money(item.quantity * item.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice__total">
          <span>Ukupno za plaćanje</span>
          <strong>{money(total)}</strong>
        </div>

        <div className="invoice__foot">
          <div className="invoice__pay">
            <div className="invoice__k">Podaci za uplatu</div>
            <p>Banka: Primer banka a.d.</p>
            <p>Račun: 000-0000000000000-00</p>
            <p className="invoice__vat">Nije u sistemu PDV-a po članu 33. Zakona o PDV-u.</p>
          </div>
          <div className="invoice__qr">
            <svg viewBox="-1 -1 27 27" aria-hidden="true" focusable="false">
              <rect x="-1" y="-1" width="27" height="27" fill="#fff" />
              <path d={QR_PATH} fill="#000" fillRule="evenodd" />
            </svg>
            <span className="invoice__qr-tag" aria-hidden="true">
              {tag}
            </span>
            <span className="invoice__qr-mark">NBS IPS QR</span>
            <span className="invoice__qr-hint">Skenirajte za instant plaćanje</span>
            <span className="sr-only">Mesto za NBS IPS QR kod; ovde je nacrtan primer koji se ne može skenirati.</span>
          </div>
        </div>

        <div className="invoice__credit">pausalni-prihodi.com</div>
      </div>
      <figcaption className="sr-only">
        Primer domaće fakture sa izmišljenim podacima, u izgledu Minimalan. Ukupno za plaćanje {money(total)}.
      </figcaption>
    </figure>
  );
}
