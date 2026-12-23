// Interaction checks for the review: performs each interaction in headless Chrome against the
// running site and writes what was done, what was measured and pass/fail into <out>/report.json
// under "interaction". Needs a production build (the guides are not involved).
//
// Usage (the site must be running on REVIEW_BASE, default http://localhost:3120):
//   node scripts/review/checks.mjs <out-dir> "<build label>"
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(repo, "package.json"));
const { chromium } = require("playwright-core");
const base = process.env.REVIEW_BASE ?? "http://localhost:3120";
const reviewDir = path.resolve(process.argv[2] ?? path.join(repo, ".impeccable/review"));
const buildLabel = process.argv[3] ?? "";
const commit = execSync("git rev-parse --short HEAD", { cwd: repo }).toString().trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r3 = (n) => Math.round(n * 1000) / 1000;

const checks = [];
const problems = [];
const add = (id, done, measured, pass) => {
  checks.push({ id, done, measured, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"} ${id}`);
};

const watch = (page, name) => {
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()) && !/404 \(Not Found\)/.test(m.text())) problems.push(`${name} console ${m.type()}: ${m.text().slice(0, 200)}`);
  });
  page.on("pageerror", (e) => problems.push(`${name} pageerror: ${e.message.slice(0, 200)}`));
  page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
};
const csp = async (page, name) => {
  const v = await page.evaluate(() => window.__csp ?? []);
  if (v.length) problems.push(`${name} CSP: ${v.join(", ")}`);
};

// The bracket's right edge in frames, from its inline style.
const bracketPos = () => {
  const b = document.querySelector(".bracket");
  return ((parseFloat(b.style.left) + parseFloat(b.style.width)) / 100) * 24;
};

// Example labels inside the viewport and not covered by anything else.
const labelState = () => {
  const tags = [...document.querySelectorAll(".example-tag")];
  const visible = tags.filter((t) => {
    const r = t.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(t).visibility === "hidden") return false;
    if (r.top < 0 || r.bottom > innerHeight + 0.5 || r.left < 0 || r.right > innerWidth + 0.5) return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return Boolean(hit && (hit === t || t.contains(hit)));
  });
  return {
    visibleUncovered: visible.length,
    where: visible.map((t) => `${t.className.replace("example-tag ", "")} @${Math.round(t.getBoundingClientRect().left)},${Math.round(t.getBoundingClientRect().top)}`),
  };
};

const visiblePlates = (limitY) =>
  [...document.querySelectorAll(".action--plate")]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width && r.height && r.top + scrollY < limitY)
    .map((r) => `${Math.round(r.top + scrollY)}-${Math.round(r.bottom + scrollY)}`);

async function fresh(context, route, width, height, name) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height });
  watch(page, name);
  await page.goto(base + route, { waitUntil: "load" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await sleep(350);
  return page;
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // 1. Pointer throw and settle.
  {
    const page = await fresh(desk, "/", 1440, 900, "throw");
    const read = () => page.evaluate(() => ({
      valuetext: document.querySelector('[role="slider"]').getAttribute("aria-valuetext"),
      rollingLeft: document.querySelectorAll(".reading__big")[1].textContent,
      yearLeft: document.querySelectorAll(".reading__big")[0].textContent,
    }));
    const before = await read();
    const bar = await page.locator(".bracket__bar").boundingBox();
    const x = bar.x + 60, y = bar.y + bar.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) { await page.mouse.move(x - i * 55, y); await sleep(12); }
    const atRelease = await page.evaluate(bracketPos);
    await page.mouse.up();
    const samples = await page.evaluate(async (fn) => {
      const pos = new Function(`return (${fn})()`);
      const list = [];
      const t0 = performance.now();
      while (performance.now() - t0 < 1600) { list.push(Math.round(pos() * 1000) / 1000); await new Promise((r) => requestAnimationFrame(r)); }
      return list;
    }, bracketPos.toString());
    const settled = samples[samples.length - 1];
    const after = await read();
    const live = await page.evaluate(() => document.querySelector('[aria-live="polite"]').textContent);
    await page.focus('[role="slider"]');
    await page.keyboard.press("ArrowRight");
    await sleep(900);
    await page.keyboard.press("ArrowLeft");
    await sleep(900);
    const roundTrip = await read();
    const measured = {
      before, atReleaseFrames: r3(atRelease), settledFrames: settled,
      settledOnFrameEdge: Math.abs(settled - Math.round(settled)) < 0.001,
      movedAfterRelease: Math.abs(samples[0] - settled) > 0.01,
      distinctPositionsAfterRelease: new Set(samples).size,
      overshoot: Math.min(...samples) < settled - 0.001 || Math.max(...samples) > settled + 0.001,
      after, liveRegion: live, keyboardRoundTripSameReading: roundTrip.rollingLeft === after.rollingLeft && roundTrip.valuetext === after.valuetext,
    };
    add("pointer-throw-and-settle",
      "1440x900: dragged the bracket bar 330 px left in six pointer moves 12 ms apart and released while moving; sampled the bracket every animation frame for 1.6 s; then one stop right and back by keyboard.",
      measured,
      measured.settledOnFrameEdge && measured.movedAfterRelease && measured.distinctPositionsAfterRelease > 3 && measured.keyboardRoundTripSameReading && after.valuetext !== before.valuetext && after.rollingLeft !== before.rollingLeft);
    await csp(page, "throw");

    await page.goto(base + "/cene", { waitUntil: "load" });
    await sleep(500);
    const inner = await page.evaluate(() => ({
      valuetext: document.querySelector('[role="slider"]').getAttribute("aria-valuetext"),
      stoppedFlag: Boolean(document.querySelector(".bracket__stopped")),
      marks: document.querySelectorAll(".strip .mark").length,
    }));
    add("inner-rail-keeps-position",
      "After the throw, opened /cene in the same browser.",
      { landingValuetext: after.valuetext, ...inner },
      inner.valuetext === roundTrip.valuetext && inner.stoppedFlag && inner.marks > 0);
    await page.close();
  }

  // 2. A draft onto a frame and back, by pointer and by keyboard.
  {
    const page = await fresh(desk, "/", 1440, 900, "draft");
    const count = () => page.evaluate(() => ({
      hanging: document.querySelectorAll(".draft").length,
      yearLeft: document.querySelectorAll(".reading__big")[0].textContent,
    }));
    const start = await count();
    const draft = await page.locator(".draft").first().boundingBox();
    const target = await page.locator('[data-month$="-09"] .frame__window').nth(1).boundingBox();
    const from = { x: draft.x + draft.width / 2, y: draft.y + draft.height / 2 };
    const to = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(from.x + ((to.x - from.x) * i) / 12, from.y + ((to.y - from.y) * i) / 12); await sleep(16); }
    await page.mouse.up();
    await sleep(600);
    const dropped = await count();
    await page.getByRole("button", { name: /Vrati nacrt od 250\.000/ }).click();
    await sleep(600);
    const returned = await count();
    // The keyboard issues a draft in the bracket's month: put the bracket at today first, so the
    // check does not depend on a position restored from storage by an earlier page.
    await page.focus('[role="slider"]');
    await page.keyboard.press("End");
    await sleep(900);
    const bracketBeforeKeyPin = await page.evaluate(() => document.querySelector('[role="slider"]').getAttribute("aria-valuetext"));
    await page.locator(".draft").first().focus();
    await page.keyboard.press("Enter");
    await sleep(500);
    const keyPinned = await count();
    const storedPins = await page.evaluate(() => JSON.parse(localStorage.getItem("pausalni-prihodi:traka") ?? "{}").pins ?? {});
    await page.getByRole("button", { name: /Vrati nacrt od 250\.000/ }).focus();
    await page.keyboard.press("Enter");
    await sleep(500);
    const keyReturned = await count();
    add("draft-pointer-drop-and-return",
      "1440x900: dragged the first draft onto September of this year by pointer, then pressed its return button.",
      { start, dropped, returned },
      dropped.hanging === start.hanging - 1 && dropped.yearLeft !== start.yearLeft && returned.hanging === start.hanging && returned.yearLeft === start.yearLeft);
    add("draft-keyboard-pin-and-return",
      "1440x900: moved the bracket to today (End), focused the first draft, pressed Enter (issues it in the bracket's month), then Enter on its return button.",
      { start, bracketBeforeKeyPin, keyPinned, storedPins, keyReturned },
      keyPinned.hanging === start.hanging - 1 && keyPinned.yearLeft !== start.yearLeft && keyReturned.hanging === start.hanging && keyReturned.yearLeft === start.yearLeft);
    await csp(page, "draft");
    await page.close();
  }

  // 3. Reduced motion.
  {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await fresh(context, "/", 1440, 900, "reduced");
    const bar = await page.locator(".bracket__bar").boundingBox();
    const x = bar.x + 60, y = bar.y + bar.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    const during = [];
    for (let i = 1; i <= 8; i++) { await page.mouse.move(x - i * 23, y); await sleep(15); during.push(r3(await page.evaluate(bracketPos))); }
    await page.mouse.up();
    const atUp = await page.evaluate(bracketPos);
    await sleep(500);
    const later = await page.evaluate(bracketPos);
    const measured = {
      positionsDuringDrag: during,
      allOnStops: during.every((p) => Math.abs(p - Math.round(p)) < 0.001 || p > 23),
      positionAtRelease: r3(atUp), positionAfter500ms: r3(later),
      noGlideAfterRelease: Math.abs(atUp - later) < 0.001,
    };
    add("reduced-motion-steps",
      "prefers-reduced-motion: reduce, 1440x900: dragged the bracket bar left in eight 23 px moves, read the position after each, released, read again after 500 ms.",
      measured, measured.allOnStops && measured.noGlideAfterRelease && new Set(during).size > 1);
    await page.close();
    await context.close();
  }

  // 4. Touch at 390.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await fresh(context, "/", 390, 844, "touch");
    const cdp = await context.newCDPSession(page);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    const swipe = async (x1, y1, x2, y2, steps = 10) => {
      await touch("touchStart", x1, y1);
      for (let i = 1; i <= steps; i++) { await touch("touchMove", x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps); await sleep(16); }
      await touch("touchEnd");
      await sleep(700);
    };
    const state = () => page.evaluate(() => ({ scrollLeft: Math.round(document.querySelector(".strip__scroller").scrollLeft), scrollY: Math.round(scrollY), valuetext: document.querySelector('[role="slider"]').getAttribute("aria-valuetext") }));
    const film = await page.locator(".stage .strip__film").boundingBox();
    const s0 = await state();
    await swipe(80, film.y + 60, 300, film.y + 62);
    const s1 = await state();
    await swipe(200, film.y + 60, 205, film.y - 240);
    const s2 = await state();
    await page.evaluate(() => scrollTo(0, 0));
    await sleep(300);
    const bar = await page.locator(".bracket__bar").boundingBox();
    const bx = Math.min(370, Math.max(20, bar.x + 40));
    await swipe(bx, bar.y + bar.height / 2, bx - 130, bar.y + bar.height / 2, 12);
    const s3 = await state();
    add("touch-horizontal-swipe-on-film",
      "390x844 touch (CDP touch events): the strip opens at its right end; swiped 220 px right across the film, toward earlier months.",
      { before: s0, after: s1 }, s1.scrollLeft !== s0.scrollLeft && Math.abs(s1.scrollY - s0.scrollY) < 5);
    add("touch-vertical-swipe-on-film",
      "390x844 touch: swiped 300 px up starting on the film.",
      { before: s1, after: s2 }, s2.scrollY > s1.scrollY + 50 && Math.abs(s2.scrollLeft - s1.scrollLeft) < 5);
    add("touch-drag-bracket-bar",
      "390x844 touch: dragged the bracket bar 130 px left.",
      { before: s1.valuetext, after: s3.valuetext }, s3.valuetext !== s1.valuetext);
    await csp(page, "touch");
    await page.close();
    await context.close();
  }

  // 5. JavaScript off.
  {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(base + "/", { waitUntil: "load" });
    const landing = await page.evaluate(() => ({
      h1: document.querySelector("h1")?.textContent,
      readings: [...document.querySelectorAll(".reading__big")].map((el) => el.textContent),
      frames: document.querySelectorAll(".stage .frame").length,
      marks: document.querySelectorAll(".stage .mark").length,
      drafts: document.querySelectorAll(".draft").length,
      exampleLabels: document.querySelectorAll(".stage .example-tag").length,
      signUpHref: document.querySelector(".stage__action a.action--plate")?.getAttribute("href"),
      invoiceLink: document.querySelector(".sample__open")?.getAttribute("href"),
    }));
    add("no-javascript-landing",
      "JavaScript disabled, 1440x900: loaded / and read the server HTML.",
      landing, landing.h1 && landing.readings.length === 2 && landing.frames === 24 && landing.marks > 0 && landing.signUpHref && landing.exampleLabels > 0 && landing.invoiceLink);
    await page.goto(base + "/kalkulator", { waitUntil: "load" });
    await page.locator('input[name="d0"]').fill("2026-03-10");
    await page.locator('input[name="a0"]').fill("250.000");
    await page.locator('select[name="c1"]').selectOption("EUR");
    await page.locator('input[name="d1"]').fill("2026-04-01");
    await page.locator('input[name="a1"]').fill("1.800");
    await page.locator('input[name="r1"]').fill("117,2");
    await page.locator('select[name="k1"]').selectOption("foreign");
    await page.locator('input[name="v1"][type="checkbox"]').uncheck();
    await Promise.all([page.waitForNavigation(), page.locator(".calc__submit").click()]);
    const calc = await page.evaluate(() => ({
      query: location.search.slice(0, 90),
      results: [...document.querySelectorAll(".calc__results p")].map((p) => p.textContent.trim()).slice(0, 4),
    }));
    add("no-javascript-calculator",
      "JavaScript disabled: filled two invoice rows (250.000 RSD domestic; 1.800 EUR at 117,2 to a foreign client, not counted for 8M) and submitted the form (GET).",
      calc, calc.query.includes("d0=") && calc.results.length > 0 && calc.results.some((t) => /460\.960/.test(t)));
    await page.close();
    await context.close();
  }

  // 6. Calculator rows kept in this browser.
  {
    const page = await desk.newPage();
    watch(page, "calc-storage");
    await page.goto(base + "/kalkulator", { waitUntil: "load" });
    await page.evaluate(() => localStorage.removeItem("pausalni-prihodi:kalkulator"));
    await page.reload({ waitUntil: "load" });
    await sleep(300);
    await page.locator('input[name="d0"]').fill("2026-05-05");
    await page.locator('input[name="a0"]').fill("333.000");
    await sleep(400);
    await page.reload({ waitUntil: "load" });
    await sleep(500);
    const kept = await page.evaluate(() => ({
      date: document.querySelector('input[name="d0"]').value,
      amount: document.querySelector('input[name="a0"]').value,
      yearUsedReading: document.querySelectorAll(".reading__big")[0].textContent,
      stored: localStorage.getItem("pausalni-prihodi:kalkulator")?.slice(0, 80),
    }));
    add("calculator-rows-kept",
      "1440x900: typed a row (5. 5. 2026, 333.000) on /kalkulator, reloaded the page.",
      kept, kept.date === "2026-05-05" && /333/.test(kept.amount) && Boolean(kept.stored));
    await page.evaluate(() => localStorage.removeItem("pausalni-prihodi:kalkulator"));
    await csp(page, "calc-storage");
    await page.close();
  }

  // 7. The example label is in view at every width and strip position.
  for (const [route, width, height] of [["/", 1440, 900], ["/", 1280, 800], ["/", 1100, 800], ["/", 390, 844], ["/", 320, 640], ["/cene", 1440, 900], ["/cene", 390, 844], ["/refund", 390, 844], ["/vodici", 320, 640], ["/nepostoji", 390, 844]]) {
    const page = await fresh(desk, route, width, height, `label${route}${width}`);
    const states = {};
    states.opening = await page.evaluate(labelState);
    await page.evaluate(() => { document.querySelector(".strip__scroller").scrollLeft = 0; });
    await sleep(200);
    states.stripScrolledToStart = await page.evaluate(labelState);
    await page.evaluate(() => { const s = document.querySelector(".strip__scroller"); s.scrollLeft = s.scrollWidth; });
    await sleep(200);
    states.stripScrolledToEnd = await page.evaluate(labelState);
    await page.focus('[role="slider"]');
    await page.keyboard.press("Home");
    await sleep(1200);
    await page.evaluate(() => scrollTo(0, 0));
    states.bracketAtEarliestStop = await page.evaluate(labelState);
    add(`example-label-in-view ${route} ${width}x${height}`,
      "Counted example labels that are inside the viewport and uncovered (elementFromPoint at their centre), at the opening, with the strip scrolled to its start and to its end, and with the bracket moved to its earliest stop (Home).",
      states, Object.values(states).every((s) => s.visibleUncovered === 1));
    await page.close();
  }

  // 8. First viewport and one solid action per screenful.
  for (const [width, height] of [[390, 844], [320, 640], [1440, 900], [1280, 800]]) {
    const page = await fresh(desk, "/", width, height, `fold${width}`);
    const m = await page.evaluate(() => {
      const box = (el) => { const r = el?.getBoundingClientRect(); return r && r.width ? { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } : null; };
      const plates = [...document.querySelectorAll(".stage .action--plate")].filter((el) => el.getBoundingClientRect().width);
      const note = [...document.querySelectorAll(".quick-action__note, .stage__action .action-field__note")].find((el) => el.getBoundingClientRect().width);
      return {
        plate: box(plates[0]), plateNote: box(note), plateNoteText: note?.textContent?.trim(),
        film: box(document.querySelector(".stage .strip__film")),
        readingFontPx: parseFloat(getComputedStyle(document.querySelector(".reading__big")).fontSize),
        overflowX: document.documentElement.scrollWidth - innerWidth,
      };
    });
    m.solidPlatesWithinFirst1000px = await page.evaluate(visiblePlates, 1000);
    const inView = (b) => b && b.top >= 0 && b.bottom <= height && b.left >= 0 && b.right <= width;
    const noteNearPlate = m.plateNote && m.plate && m.plateNote.top < m.plate.bottom + 40 && m.plateNote.bottom > m.plate.top - 10;
    add(`first-viewport ${width}x${height}`,
      "Fresh landing page: measured the visible primary plate, the line that qualifies it, the strip's film, and the solid plates in the first 1000 px.",
      { ...m, noteBesideOrUnderPlate: noteNearPlate },
      inView(m.plate) && inView(m.plateNote) && noteNearPlate && inView({ ...m.film, left: 0, right: width }) && m.overflowX === 0 && m.solidPlatesWithinFirst1000px.length === 1);
    await page.close();
  }

  // 9. The 11 px labels fit their frames.
  {
    const results = {};
    let ok = true;
    for (const [width, height] of [[1100, 800], [1240, 800], [1280, 800], [1440, 900], [390, 844], [320, 640]]) {
      const page = await fresh(desk, "/", width, height, `small${width}`);
      const m = await page.evaluate(() => {
        const year = [...document.querySelectorAll(".frame__year")].map((y) => {
          const frame = y.closest(".frame").getBoundingClientRect();
          const month = y.parentElement.querySelector(".frame__edge").getBoundingClientRect();
          const win = y.parentElement.querySelector(".frame__window").getBoundingClientRect();
          const r = y.getBoundingClientRect();
          return { px: parseFloat(getComputedStyle(y).fontSize), gapToMonth: Math.round((r.left - month.right) * 10) / 10, rightInset: Math.round((frame.right - r.right) * 10) / 10, overWindow: Math.round((r.bottom - win.top) * 10) / 10 };
        });
        const drafts = [...document.querySelectorAll(".draft__label")].map((l) => ({ px: parseFloat(getComputedStyle(l).fontSize), overflow: l.scrollWidth - l.clientWidth, fitsDraft: l.getBoundingClientRect().right <= l.closest(".draft").getBoundingClientRect().right - 2 }));
        const tag = document.querySelector(".bracket__tag");
        const tagBox = tag && tag.getBoundingClientRect().width ? { px: parseFloat(getComputedStyle(tag).fontSize), insideBar: tag.getBoundingClientRect().bottom <= tag.closest(".bracket__bar").getBoundingClientRect().bottom } : null;
        return { year, drafts, bracketTag: tagBox };
      });
      results[`${width}x${height}`] = m;
      ok = ok && m.year.every((y) => y.px >= 11 && y.gapToMonth >= 2 && y.rightInset >= 0 && y.overWindow <= 0)
        && m.drafts.every((d) => d.px >= 11 && d.overflow <= 0 && d.fitsDraft)
        && (!m.bracketTag || (m.bracketTag.px >= 11 && m.bracketTag.insideBar));
      await page.close();
    }
    add("small-labels-fit",
      "Landing page at six widths: measured the year beside the January month, the drafts' NACRT label and the bracket's PRIMER tag.",
      results, ok);
  }

  // 10. Focus keeps an element's shape; the two former contrast traps resolve to passing pairs.
  {
    const page = await fresh(desk, "/", 1440, 900, "focus");
    const plate = page.locator(".stage__action .action--plate");
    const radiusBefore = await plate.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    let focused = false;
    for (let i = 0; i < 30 && !focused; i++) {
      await page.keyboard.press("Tab");
      focused = await plate.evaluate((el) => document.activeElement === el && el.matches(":focus-visible"));
    }
    const radiusFocused = await plate.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    const outline = await plate.evaluate((el) => `${getComputedStyle(el).outlineStyle} ${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineColor}`);
    add("focus-keeps-shape",
      "1440x900: tabbed to the plate in the action field and compared its corner radius before and while focused.",
      { focused, radiusBefore, radiusFocused, outline },
      focused && radiusBefore === radiusFocused && /solid 3px/.test(outline));

    const traps = await page.evaluate(() => {
      const lum = (rgb) => {
        const [r, g, b] = rgb.map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
      const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { rgb: m.slice(0, 3), a: m[3] ?? 1 }; };
      const over = (fg, bg) => fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a));
      const orange = [255, 97, 19];
      const black = [0, 0, 0];
      const field = document.createElement("div");
      field.className = "field--orange";
      field.innerHTML = '<span class="soft">x</span>';
      const action = document.createElement("a");
      action.className = "action";
      action.textContent = "x";
      document.body.append(field, action);
      const soft = parse(getComputedStyle(field.querySelector(".soft")).color);
      const act = parse(getComputedStyle(action).color);
      const border = parse(getComputedStyle(action).borderTopColor);
      field.remove();
      action.remove();
      return {
        softOnOrange: { color: `rgb(${soft.rgb.join(" ")} / ${soft.a})`, contrast: ratio(over(soft, orange), orange) },
        outlineActionOnBlack: { color: `rgb(${act.rgb.join(" ")})`, border: `rgb(${border.rgb.join(" ")})`, contrast: ratio(over(act, black), black) },
      };
    });
    add("contrast-traps-closed",
      "1440x900: placed a .soft inside a .field--orange and an .action on the black ground, read their computed colours and computed the contrast against their ground.",
      traps, traps.softOnOrange.contrast >= 4.5 && traps.outlineActionOnBlack.contrast >= 4.5);
    await page.close();
  }

  // 11. The invoice plate opens at full size.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    watch(page, "invoice");
    await page.goto(base + "/", { waitUntil: "load" });
    const info = await page.evaluate(() => {
      const link = document.querySelector(".sample__open");
      const img = document.querySelector(".sample__window img");
      const plate = document.querySelector(".sample__window").getBoundingClientRect();
      return { href: link.getAttribute("href"), name: link.textContent.trim(), focusable: link.tabIndex === 0, altLength: img.alt.length, imageInsideLink: link.contains(img), plateWidthPx: Math.round(plate.width) };
    });
    const res = await page.request.get(base + info.href);
    info.status = res.status();
    info.contentType = res.headers()["content-type"];
    await page.locator(".sample__window").scrollIntoViewIfNeeded();
    const plate = await page.locator(".sample__window").boundingBox();
    await Promise.all([page.waitForURL((u) => u.pathname === info.href), page.touchscreen.tap(plate.x + plate.width * 0.7, plate.y + plate.height * 0.8)]);
    info.afterTapOnPlate = await page.evaluate(() => ({ path: location.pathname, naturalWidth: document.images[0]?.naturalWidth, naturalHeight: document.images[0]?.naturalHeight }));
    await page.goBack({ waitUntil: "load" });
    await page.locator(".sample__open").focus();
    await Promise.all([page.waitForURL((u) => u.pathname === info.href), page.keyboard.press("Enter")]);
    info.afterEnterOnLink = await page.evaluate(() => location.pathname);
    add("invoice-plate-opens-full-size",
      "390x844 touch: read the link and image, fetched the link target, tapped the plate near its QR corner, went back, focused the link and pressed Enter.",
      info,
      info.status === 200 && /image\/webp/.test(info.contentType ?? "") && info.afterTapOnPlate.naturalWidth === 1588 && info.afterEnterOnLink === info.href && info.altLength > 300 && !info.imageInsideLink && /punoj veli/.test(info.name));
    await page.close();
    await context.close();
  }
} finally {
  await browser.close();
}

fs.mkdirSync(reviewDir, { recursive: true });
const reportFile = path.join(reviewDir, "report.json");
const report = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, "utf8")) : {};
report.interaction = {
  build: buildLabel, commit, ranAt: new Date().toISOString(), script: "scripts/review/checks.mjs (headless Chrome via playwright-core)",
  passed: checks.filter((c) => c.pass).length, failed: checks.filter((c) => !c.pass).length, problems, checks,
};
fs.writeFileSync(reportFile, JSON.stringify(report, null, 1));
console.log(`passed ${report.interaction.passed}, failed ${report.interaction.failed}, problems ${problems.length}`);
if (problems.length) console.log(problems.join("\n"));
process.exit(report.interaction.failed || problems.length ? 1 : 0);
