import { APP_URL, SITE_URL as PRODUCTION_SITE_URL } from "@/content/site";

/**
 * The public origin used for canonical URLs, the sitemap and structured data. Baked in at build
 * time from NEXT_PUBLIC_SITE_URL (http://localhost:<port> under scripts/dev-local.sh).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || PRODUCTION_SITE_URL).replace(/\/$/, "");

export { APP_URL };

export const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).toString();
