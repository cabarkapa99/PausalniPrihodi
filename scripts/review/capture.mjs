// Review captures: full-page or first-viewport screenshots of the site, each validated (every image
// loaded after scrolling to the bottom and back, no horizontal overflow, no CSP violation, no console
// error) and recorded in <out>/report.json under "shots".
//
// Usage (the site must be running on REVIEW_BASE, default http://localhost:3120):
//   node scripts/review/capture.mjs <out-dir> <name,name,...|all|production|drafts> "<build label>"
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(repo, "package.json"));
const { chromium } = require("playwright-core");
const base = process.env.REVIEW_BASE ?? "http://localhost:3120";
const out = path.resolve(process.argv[2] ?? path.join(repo, ".impeccable/review"));
const build = process.argv[4] ?? "";
const commit = execSync("git rev-parse --short HEAD", { cwd: repo }).toString().trim();

// name: [route, width, height, fullPage, loadExample]
export const shots = {
  desktop: ["/", 1440, 900, true], "desktop-fold": ["/", 1440, 900, false], "desktop-1280": ["/", 1280, 800, false],
  mobile: ["/", 390, 844, true], "mobile-fold": ["/", 390, 844, false], "mobile-320": ["/", 320, 640, false],
  "kalkulator-desktop": ["/kalkulator", 1440, 900, true, true], "kalkulator-mobile": ["/kalkulator", 390, 844, true, true],
  "cene-desktop": ["/cene", 1440, 900, true], "cene-mobile": ["/cene", 390, 844, true],
  "vodic-desktop": ["/vodici/limiti-za-pausalce", 1440, 900, true], "vodic-mobile": ["/vodici/limiti-za-pausalce", 390, 844, true],
  "vodici-desktop": ["/vodici", 1440, 900, true], "vodici-mobile": ["/vodici", 390, 844, true],
  "vodici-uskoro-desktop": ["/vodici", 1440, 900, true], "vodici-uskoro-mobile": ["/vodici", 390, 844, true],
  "pravna-desktop": ["/refund", 1440, 900, true], "pravna-mobile": ["/refund", 390, 844, true],
  "404-desktop": ["/nepostoji", 1440, 900, false], "404-mobile": ["/nepostoji", 390, 844, false],
};
// The guide pages need a build with SHOW_DRAFTS=1 (the guides are unpublished); "vodici-uskoro-*"
// shows the same route from a production build, where no guide is published yet.
const draftsOnly = ["vodic-desktop", "vodic-mobile", "vodici-desktop", "vodici-mobile"];
const groups = {
  all: Object.keys(shots),
  drafts: draftsOnly,
  production: Object.keys(shots).filter((name) => !draftsOnly.includes(name)),
};
const names = groups[process.argv[3]] ?? (process.argv[3] ?? "").split(",").filter(Boolean);

fs.mkdirSync(out, { recursive: true });
const reportFile = path.join(out, "report.json");
const report = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, "utf8")) : {};
report.shots ??= {};

const browser = await chromium.launch({ channel: "chrome", headless: true });
let failed = 0;
try {
  for (const name of names) {
    const [route, width, height, full, example] = shots[name];
    // Stills show the layout, so nothing is caught halfway through arriving: reduced motion leaves
    // every piece in place (the movement itself is checked in checks.mjs).
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const issues = [];
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type()) && !/404 \(Not Found\)/.test(m.text())) issues.push(`${m.type()}: ${m.text().slice(0, 160)}`);
    });
    page.on("pageerror", (e) => issues.push(`pageerror: ${e.message.slice(0, 160)}`));
    await page.addInitScript(() => {
      window.__csp = [];
      document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(e.violatedDirective));
    });
    const response = await page.goto(base + route, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    // The home page's model of the year (standing still here, with reduced motion) is drawn once its
    // code has arrived.
    if (route === "/") {
      await page
        .waitForFunction(() => !document.documentElement.hasAttribute("data-scene") || document.querySelector(".stage")?.classList.contains("is-live"), null, { timeout: 8000 })
        .catch(() => issues.push("the model of the year did not start"));
    }
    if (example) {
      await page.getByRole("button", { name: "Učitaj primer" }).click();
      await page.waitForTimeout(400);
    }
    // Scroll to the bottom and back so every lazy image is requested, then wait for all of them. The
    // jumps are instant: the site sets scroll-behavior: smooth, and smooth steps 90 ms apart never
    // reach the bottom of a long page, so its last lazy image (the footer's logo) was never asked for.
    await page.evaluate(async () => {
      const jump = (top) => scrollTo({ top, behavior: "instant" });
      for (let y = 0; y <= document.documentElement.scrollHeight; y += Math.max(300, innerHeight * 0.7)) {
        jump(y);
        await new Promise((r) => setTimeout(r, 90));
      }
      jump(document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 250));
      jump(0);
    });
    let imagesOk = true;
    try {
      await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 15000 });
    } catch {
      imagesOk = false;
    }
    await page.waitForTimeout(600);
    const checks = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      images: [...document.images].map((img) => `${img.alt ? img.alt.slice(0, 24) : decodeURIComponent(img.src).split("/").pop().slice(0, 40)}:${img.complete && img.naturalWidth > 0 ? "ok" : "MISSING"}`),
      csp: window.__csp,
      h1: document.querySelector("h1")?.textContent?.trim().slice(0, 60),
      height: document.documentElement.scrollHeight,
    }));
    if (!imagesOk) issues.push(`an image did not load: ${checks.images.filter((i) => i.endsWith(":MISSING")).join(", ")}`);
    if (checks.overflowX > 0) issues.push(`horizontal overflow ${checks.overflowX}px`);
    if (checks.csp.length) issues.push(`CSP: ${checks.csp.join(", ")}`);
    const file = path.join(out, `${name}.png`);
    await page.screenshot({ path: file, fullPage: full });
    await context.close();
    const entry = { build, commit, route, size: `${width}x${height}`, fullPage: full, status: response?.status(), ...checks, issues };
    report.shots[name] = entry;
    if (issues.length) failed++;
    console.log(`${name} [${build} ${commit}] ${response?.status()} images=${checks.images.map((i) => i.split(":").pop()).join(",") || "none"} issues=${issues.length ? issues.join("; ") : "none"} h=${checks.height}`);
  }
} finally {
  await browser.close();
}
delete report.orangeShare;
fs.writeFileSync(reportFile, JSON.stringify(report, null, 1));
process.exit(failed ? 1 : 0);
