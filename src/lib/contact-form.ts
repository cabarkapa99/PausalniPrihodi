// Shared by the contact form (browser) and /api/contact (server). No server-only imports here.

/** Maximum lengths, in characters, after trimming. */
export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  subject: 150,
  message: 5000,
} as const;

/** Hidden field that people never see or fill in; bots that fill every field do. */
export const HONEYPOT_FIELD = "website";

/** A form sent faster than this after it appeared was not typed by a person. */
export const MIN_FILL_MS = 3000;
