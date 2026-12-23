import { beforeEach, describe, expect, it } from "vitest";

import { clientAddress, rateLimited, resetRateLimits, trustedProxyHops } from "./rate-limit";

const headers = (xff?: string) => new Headers(xff === undefined ? {} : { "x-forwarded-for": xff });

describe("clientAddress", () => {
  it("reads the entry our outermost proxy wrote (Cloudflare -> nginx -> Traefik, 2 hops)", () => {
    // Cloudflare: XFF = visitor; nginx appends the visitor it resolved from CF-Connecting-IP;
    // Traefik appends nginx's address.
    expect(clientAddress(headers("203.0.113.7, 203.0.113.7, 100.64.0.1"), 2)).toBe("203.0.113.7");
  });

  it("ignores whatever the client put on the left", () => {
    expect(clientAddress(headers("6.6.6.6, 1.2.3.4, 203.0.113.7, 203.0.113.7, 100.64.0.1"), 2)).toBe(
      "203.0.113.7",
    );
  });

  it("uses the right-most entry when there are fewer entries than hops", () => {
    expect(clientAddress(headers("198.51.100.2"), 2)).toBe("198.51.100.2");
    expect(clientAddress(headers(), 2)).toBe("unknown");
    expect(clientAddress(headers(" , "), 2)).toBe("unknown");
  });

  it("supports other hop counts", () => {
    expect(clientAddress(headers("a, b, c"), 1)).toBe("c");
    expect(clientAddress(headers("a, b, c"), 3)).toBe("a");
  });
});

describe("trustedProxyHops", () => {
  it("defaults to 2 and accepts small positive integers", () => {
    expect(trustedProxyHops(undefined)).toBe(2);
    expect(trustedProxyHops("")).toBe(2);
    expect(trustedProxyHops("1")).toBe(1);
    expect(trustedProxyHops("3")).toBe(3);
    expect(trustedProxyHops("0")).toBe(2);
    expect(trustedProxyHops("abc")).toBe(2);
  });
});

describe("rateLimited", () => {
  beforeEach(() => resetRateLimits());

  it("allows the limit and refuses the next call in the same window", () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) expect(rateLimited("k", 5, 600_000, now + i)).toBe(false);
    expect(rateLimited("k", 5, 600_000, now + 10)).toBe(true);
    expect(rateLimited("other", 5, 600_000, now + 10)).toBe(false);
  });

  it("starts a new window after the old one ends", () => {
    const now = 2_000_000;
    for (let i = 0; i < 6; i++) rateLimited("k", 5, 1_000, now);
    expect(rateLimited("k", 5, 1_000, now + 999)).toBe(true);
    expect(rateLimited("k", 5, 1_000, now + 1_000)).toBe(false);
  });
});
