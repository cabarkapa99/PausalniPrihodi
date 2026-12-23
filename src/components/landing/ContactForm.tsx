"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { ArrowMark } from "@/components/site/Marks";
import { CONTACT_LIMITS, HONEYPOT_FIELD } from "@/lib/contact-form";

type Status = { type: "idle" | "success" | "error"; message?: string };

/**
 * The contact form. Posts JSON to /api/contact, which rate-limits, validates, drops bots (the
 * honeypot field and messages sent within seconds of the form appearing) and stores the message.
 */
export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      subject: String(data.get("subject") || ""),
      message: String(data.get("message") || ""),
      [HONEYPOT_FIELD]: String(data.get(HONEYPOT_FIELD) || ""),
      elapsedMs: shownAt.current ? Date.now() - shownAt.current : 0,
    };

    setSubmitting(true);
    setStatus({ type: "idle" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!response.ok) throw new Error(body.error || "Došlo je do greške. Pokušajte ponovo.");
      form.reset();
      shownAt.current = Date.now();
      setStatus({ type: "success", message: body.message || "Poruka je poslata." });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Došlo je do greške. Pokušajte ponovo.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact" onSubmit={onSubmit} noValidate={false}>
      <noscript>
        <p className="contact__noscript">
          Formular šalje poruku uz pomoć JavaScript-a. Bez njega pišite nam na{" "}
          <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </noscript>
      <div className="contact__row">
        <div className="contact__field">
          <label htmlFor="contact-name">Ime i prezime</label>
          <input
            className="input input--text"
            id="contact-name"
            name="name"
            required
            maxLength={CONTACT_LIMITS.name}
            autoComplete="name"
            disabled={submitting}
          />
        </div>
        <div className="contact__field">
          <label htmlFor="contact-email">Email</label>
          <input
            className="input input--text"
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={CONTACT_LIMITS.email}
            autoComplete="email"
            inputMode="email"
            disabled={submitting}
          />
        </div>
      </div>
      <div className="contact__field">
        <label htmlFor="contact-subject">Tema</label>
        <input
          className="input input--text"
          id="contact-subject"
          name="subject"
          required
          maxLength={CONTACT_LIMITS.subject}
          disabled={submitting}
          placeholder="Na primer: pitanje o Pro planu"
        />
      </div>
      <div className="contact__field">
        <label htmlFor="contact-message">Poruka</label>
        <textarea
          className="input input--text contact__message"
          id="contact-message"
          name="message"
          required
          maxLength={CONTACT_LIMITS.message}
          rows={5}
          disabled={submitting}
        />
      </div>
      {/* Honeypot: hidden from people and assistive technology; bots fill it in. */}
      <div aria-hidden="true" className="contact__trap">
        <label htmlFor={HONEYPOT_FIELD}>Ne popunjavajte ovo polje</label>
        <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="contact__send">
        <button type="submit" className="action action--small action--ink" disabled={submitting}>
          {submitting ? "Slanje…" : "Pošalji poruku"}
          <ArrowMark />
        </button>
        {/* Always rendered, so screen readers announce the result when it appears. */}
        <p
          role="status"
          aria-live="polite"
          className={`contact__status${status.type === "error" ? " is-error" : ""}`}
        >
          {status.message ?? ""}
        </p>
      </div>
      <p className="contact__consent">
        Slanjem poruke pristajete da vaše podatke koristimo samo da bismo vam odgovorili, kako je opisano u{" "}
        <Link href="/privacy">Politici privatnosti</Link>.
      </p>
    </form>
  );
}
