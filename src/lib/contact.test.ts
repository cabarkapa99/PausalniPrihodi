import { describe, expect, it } from "vitest";

import { contactNotification, escapeHtml, parseContact } from "./contact";

const valid = {
  name: "  Ana Anić ",
  email: " ana@primer.rs ",
  subject: "Pitanje o Pro planu",
  message: "Zdravo,\nkako se plaća Pro?",
  website: "",
  elapsedMs: 12_000,
};

describe("parseContact", () => {
  it("accepts and trims a valid message", () => {
    expect(parseContact(valid)).toEqual({
      kind: "valid",
      message: {
        name: "Ana Anić",
        email: "ana@primer.rs",
        subject: "Pitanje o Pro planu",
        message: "Zdravo,\nkako se plaća Pro?",
      },
    });
  });

  it("refuses missing, empty, wrong-type and too-long fields with a Serbian message", () => {
    expect(parseContact({ ...valid, name: "   " })).toMatchObject({ kind: "invalid", error: expect.stringContaining("obavezno") });
    expect(parseContact({ ...valid, email: "nije-email" })).toMatchObject({ kind: "invalid", error: "Email adresa nije ispravna." });
    expect(parseContact({ ...valid, subject: 42 })).toMatchObject({ kind: "invalid" });
    expect(parseContact({ ...valid, name: "x".repeat(101) })).toMatchObject({ kind: "invalid", error: expect.stringContaining("100") });
    expect(parseContact({ ...valid, subject: "x".repeat(151) })).toMatchObject({ kind: "invalid" });
    expect(parseContact({ ...valid, message: "x".repeat(5001) })).toMatchObject({ kind: "invalid" });
    expect(parseContact({ ...valid, email: `${"a".repeat(250)}@b.rs` })).toMatchObject({ kind: "invalid" });
    expect(parseContact(null)).toMatchObject({ kind: "invalid" });
    expect(parseContact("text")).toMatchObject({ kind: "invalid" });
  });

  it("accepts fields at their maximum length", () => {
    expect(parseContact({ ...valid, name: "x".repeat(100), subject: "y".repeat(150), message: "z".repeat(5000) })).toMatchObject({
      kind: "valid",
    });
  });

  it("treats a filled honeypot or a form sent too fast as a bot", () => {
    expect(parseContact({ ...valid, website: "http://spam" })).toEqual({ kind: "bot" });
    expect(parseContact({ ...valid, elapsedMs: 800 })).toEqual({ kind: "bot" });
    expect(parseContact({ ...valid, elapsedMs: undefined })).toEqual({ kind: "bot" });
  });
});

describe("contactNotification", () => {
  it("escapes every user field in the HTML part", () => {
    const { html, text, subject } = contactNotification({
      name: '<img src=x onerror="alert(1)">',
      email: "a@b.rs",
      subject: "Hi <b>there</b>\r\nBcc: victim@example.com",
      message: "<script>alert('x')</script> & more",
    });
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt; &amp; more");
    expect(text).toContain("<script>alert('x')</script> & more");
    expect(subject).not.toMatch(/[\r\n]/);
  });

  it("escapes the five HTML-significant characters", () => {
    expect(escapeHtml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&#39;");
  });
});
