// In-memory fixed-window rate limiting. Fine for this site's single container; if the site ever runs
// in several containers, each keeps its own counts (move the counter to Redis then).

type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();
const MAX_TRACKED_KEYS = 10_000;

/** True when `key` has made more than `limit` calls within the current `windowMs` window. */
export function rateLimited(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    if (windows.size >= MAX_TRACKED_KEYS) {
      for (const [entryKey, entry] of windows) if (entry.resetAt <= now) windows.delete(entryKey);
    }
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  current.count += 1;
  return current.count > limit;
}

/** For tests. */
export const resetRateLimits = () => windows.clear();

/**
 * The visitor's address from X-Forwarded-For.
 *
 * Every proxy appends the address it received the request from, so only the right-hand end of the
 * header was written by proxies we run; anything to the left of that is whatever the client sent
 * and must not be trusted. `trustedHops` is the number of our proxies that append an entry.
 *
 * On this hosting the chain is Cloudflare, then the nginx edge, then Coolify's Traefik:
 *   - the nginx edge resolves the visitor from Cloudflare's CF-Connecting-IP (real_ip module, only
 *     for Cloudflare's address ranges) and appends that address;
 *   - Traefik appends the nginx edge's address.
 * So with TRUST_PROXY_HOPS=2 the entry we read, second from the right, is the visitor as the nginx
 * edge saw it. A client-supplied X-Forwarded-For only adds entries further left, which are ignored.
 */
export function clientAddress(headers: Headers, trustedHops: number): string {
  const entries = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (entries.length < trustedHops) {
    // Fewer entries than proxies we run: the request did not come through the normal chain (for
    // example a local request). Use the right-most entry if there is one.
    return entries.at(-1) ?? "unknown";
  }
  return entries[entries.length - trustedHops] ?? "unknown";
}

export function trustedProxyHops(value = process.env.TRUST_PROXY_HOPS): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 10 ? parsed : 2;
}
