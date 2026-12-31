// Runs once when the Next server starts (not during `next build`).
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  if (!process.env.REVALIDATE_SECRET) {
    console.warn(
      "REVALIDATE_SECRET is not set: CMS edits will not refresh pages on save; pages update on their " +
        "12-hour schedule instead. Set REVALIDATE_SECRET (e.g. `openssl rand -hex 32`) to enable it.",
    );
  }
}
