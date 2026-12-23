import type { CollectionConfig } from "payload";

import { CONTACT_LIMITS } from "../lib/contact-form.ts";

// Written only by /api/contact through the Local API (overrideAccess), never through Payload's
// public REST API. A submission is stored before the email goes out, so it survives an email
// failure: an empty "notifiedAt" means no email was sent for it.
export const ContactSubmissions: CollectionConfig = {
  slug: "contact-submissions",
  labels: { singular: "Poruka", plural: "Poruke sa sajta" },
  admin: {
    useAsTitle: "subject",
    defaultColumns: ["name", "email", "subject", "createdAt", "notifiedAt"],
  },
  defaultSort: "-createdAt",
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      maxLength: CONTACT_LIMITS.name,
      label: "Ime i prezime",
    },
    { name: "email", type: "email", required: true, label: "Email" },
    {
      name: "subject",
      type: "text",
      required: true,
      maxLength: CONTACT_LIMITS.subject,
      label: "Predmet",
    },
    {
      name: "message",
      type: "textarea",
      required: true,
      maxLength: CONTACT_LIMITS.message,
      label: "Poruka",
    },
    {
      name: "notifiedAt",
      type: "date",
      label: "Email poslat",
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Prazno znači da email nije poslat (SMTP nije podešen ili slanje nije uspelo).",
      },
    },
  ],
};
