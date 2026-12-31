import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from "payload";

// Payload hooks that refresh the cached pages after an editor saves content.
//
// The hooks run inside Payload, which may be the Next server (admin saves) or a script (the seed),
// so they cannot call Next's revalidatePath directly. They POST to this server's own
// /api/revalidate route instead. The target is this machine (REVALIDATE_ORIGIN, or 127.0.0.1 on
// PORT), never a host taken from the request, so the secret cannot be sent elsewhere.
//
// The site is a dozen pages that share content (the FAQ is on two pages, site settings are in the
// footer), so every change refreshes the whole site rather than tracking which page uses what.

type RevalidateTarget = {
  path: string;
  type?: "layout" | "page";
};

const SITE_TARGETS: RevalidateTarget[] = [
  { path: "/", type: "layout" },
  { path: "/sitemap.xml" },
];

const revalidateOrigin = () =>
  (process.env.REVALIDATE_ORIGIN || `http://127.0.0.1:${process.env.PORT || "3000"}`).replace(
    /\/$/,
    "",
  );

export const revalidateSite = async (targets: RevalidateTarget[] = SITE_TARGETS) => {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    // Warned about once at server start (src/instrumentation.ts); pages then refresh on their
    // 12-hour ISR schedule.
    return;
  }

  const endpoint = `${revalidateOrigin()}/api/revalidate`;
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ targets }),
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn(`On-demand revalidation failed (${response.status}) for ${endpoint}.`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`On-demand revalidation request error: ${message}`);
  }
};

// Scripts that write many documents (the seed) pass `context: { skipRevalidate: true }`.
const skip = (context: Record<string, unknown> | undefined) => Boolean(context?.skipRevalidate);

export const revalidateAfterGlobalChange: GlobalAfterChangeHook = async ({ context }) => {
  if (!skip(context)) await revalidateSite();
};

export const revalidateAfterDocumentChange: CollectionAfterChangeHook = async ({ context }) => {
  if (!skip(context)) await revalidateSite();
};

export const revalidateAfterDocumentDelete: CollectionAfterDeleteHook = async ({ context }) => {
  if (!skip(context)) await revalidateSite();
};
