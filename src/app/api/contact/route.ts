import { NextResponse, type NextRequest } from "next/server";
import nodemailer from "nodemailer";

import { contactNotification, parseContact, type ContactMessage } from "@/lib/contact";
import { getSite } from "@/lib/content";
import { getPayloadClient } from "@/lib/payload";
import { clientAddress, rateLimited, trustedProxyHops } from "@/lib/rate-limit";

// The contact form. Order of work: rate limit, validate, drop bots silently, store the message,
// then email it to the site's contact address. A stored message survives an email failure (its
// notifiedAt stays empty), and the visitor gets the same answer either way.
//
// No confirmation email goes to the address the visitor typed: it would let anyone send our email,
// with their text in it, to any address.

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

const SUCCESS = { message: "Poruka je poslata. Odgovorićemo vam emailom." };

const json = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status });

const smtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

async function sendNotification(message: ContactMessage, to: string) {
  const port = Number.parseInt(process.env.SMTP_PORT || "587", 10);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const { subject, text, html } = contactNotification(message);
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    replyTo: { name: message.name.replace(/[\r\n]+/g, " "), address: message.email },
    subject,
    text,
    html,
  });
}

export async function POST(request: NextRequest) {
  const address = clientAddress(request.headers, trustedProxyHops());
  if (rateLimited(`contact:${address}`, RATE_LIMIT, RATE_WINDOW_MS)) {
    return json({ error: "Poslali ste previše poruka. Pokušajte ponovo za nekoliko minuta." }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Neispravan zahtev. Osvežite stranu i pokušajte ponovo." }, 400);
  }

  const parsed = parseContact(body);
  if (parsed.kind === "invalid") return json({ error: parsed.error }, 400);
  if (parsed.kind === "bot") return json(SUCCESS);

  const { message } = parsed;
  let payload: Awaited<ReturnType<typeof getPayloadClient>>;
  let id: number | string;
  try {
    payload = await getPayloadClient();
    const doc = await payload.create({
      collection: "contact-submissions",
      data: message,
      overrideAccess: true,
    });
    id = doc.id;
  } catch (error) {
    console.error("Contact form: storing the message failed.", error);
    return json(
      { error: `Poruka nije sačuvana. Pokušajte ponovo ili pišite na ${(await getSite()).contactEmail}.` },
      500,
    );
  }

  if (!smtpConfigured()) {
    console.warn(`Contact form: SMTP is not configured; message ${id} is stored only.`);
    return json(SUCCESS);
  }

  try {
    const site = await getSite();
    await sendNotification(message, process.env.CONTACT_EMAIL || site.contactEmail);
    await payload.update({
      collection: "contact-submissions",
      id,
      data: { notifiedAt: new Date().toISOString() },
      overrideAccess: true,
    });
  } catch (error) {
    console.error(`Contact form: email for message ${id} failed; the message is stored.`, error);
  }
  return json(SUCCESS);
}
