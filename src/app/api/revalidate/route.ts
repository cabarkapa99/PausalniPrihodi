import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

// On-demand revalidation, called by the Payload hooks in src/lib/revalidate.ts after an editor
// saves content. Requires REVALIDATE_SECRET (no fallback to another secret).

type RevalidateTarget = {
  path: string;
  type?: "layout" | "page";
};

const normalizeTargets = (input: unknown): RevalidateTarget[] => {
  if (!Array.isArray(input)) return [];

  return input.reduce<RevalidateTarget[]>((targets, entry) => {
    if (!entry || typeof entry !== "object") return targets;

    const path = (entry as { path?: unknown }).path;
    const type = (entry as { type?: unknown }).type;

    if (typeof path !== "string" || !path.startsWith("/")) return targets;
    if (type !== undefined && type !== "layout" && type !== "page") return targets;

    targets.push({ path, type });
    return targets;
  }, []);
};

/** Compares in constant time, so the response time does not reveal how much of a guess was right. */
const secretMatches = (provided: string | null, expected: string) => {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret || !secretMatches(request.headers.get("x-revalidate-secret"), expectedSecret)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { targets?: unknown } | null;
  const targets = normalizeTargets(body?.targets);

  if (!targets.length) {
    return NextResponse.json(
      { ok: false, error: "No valid revalidation targets provided" },
      { status: 400 },
    );
  }

  for (const target of targets) {
    revalidatePath(target.path, target.type);
  }
  // Content cached outside the page cache (the calculator's copy, src/app/(frontend)/kalkulator).
  revalidateTag("cms");

  return NextResponse.json({ ok: true, revalidated: targets });
}
