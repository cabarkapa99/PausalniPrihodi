import { z } from "zod";

import { CONTACT_LIMITS, HONEYPOT_FIELD, MIN_FILL_MS } from "@/lib/contact-form";

// Validation and email text for the contact form (/api/contact). Pure functions, unit-tested.

const field = (label: string, max: number) =>
  z
    .string({ error: `${label} je obavezno polje.` })
    .trim()
    .min(1, `${label} je obavezno polje.`)
    .max(max, `${label} može imati najviše ${max.toLocaleString("sr-Latn-RS")} znakova.`);

export const contactSchema = z.object({
  name: field("Ime i prezime", CONTACT_LIMITS.name),
  email: z
    .string({ error: "Email je obavezno polje." })
    .trim()
    .max(CONTACT_LIMITS.email, `Email može imati najviše ${CONTACT_LIMITS.email} znakova.`)
    .pipe(z.email("Email adresa nije ispravna.")),
  subject: field("Tema", CONTACT_LIMITS.subject),
  message: field("Poruka", CONTACT_LIMITS.message),
  [HONEYPOT_FIELD]: z.string().max(500).optional().default(""),
  // Milliseconds between the form appearing and being sent, measured in the browser.
  elapsedMs: z.number().nonnegative().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactMessage = Pick<ContactInput, "name" | "email" | "subject" | "message">;

export type ParsedContact =
  | { kind: "valid"; message: ContactMessage }
  /** Sent by a bot (honeypot filled, or sent too fast): answer success, store and send nothing. */
  | { kind: "bot" }
  | { kind: "invalid"; error: string };

export function parseContact(body: unknown): ParsedContact {
  const result = contactSchema.safeParse(body);
  if (!result.success) {
    return { kind: "invalid", error: result.error.issues[0]?.message ?? "Neispravni podaci." };
  }
  const { [HONEYPOT_FIELD]: honeypot, elapsedMs, ...message } = result.data;
  if (honeypot !== "" || elapsedMs === undefined || elapsedMs < MIN_FILL_MS) return { kind: "bot" };
  return { kind: "valid", message };
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

/** Removes line breaks, so user text can never add email headers. */
const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

/** The notification to the site's contact address. All user input is escaped in the HTML part. */
export function contactNotification(message: ContactMessage) {
  const subject = `Nova poruka sa sajta: ${singleLine(message.subject)}`;
  const text = [
    "Nova poruka sa kontakt forme na pausalni-prihodi.com",
    "",
    `Ime i prezime: ${singleLine(message.name)}`,
    `Email: ${singleLine(message.email)}`,
    `Tema: ${singleLine(message.subject)}`,
    "",
    message.message,
    "",
    "Odgovor na ovaj email ide pošiljaocu.",
  ].join("\n");

  const html = `<div style="font-family: Arial, sans-serif; max-width: 600px;">
  <h2>Nova poruka sa kontakt forme</h2>
  <p><strong>Ime i prezime:</strong> ${escapeHtml(message.name)}</p>
  <p><strong>Email:</strong> ${escapeHtml(message.email)}</p>
  <p><strong>Tema:</strong> ${escapeHtml(message.subject)}</p>
  <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(message.message)}</p>
  <p style="color: #6b7280; font-size: 13px;">Odgovor na ovaj email ide pošiljaocu.</p>
</div>`;

  return { subject, text, html };
}
