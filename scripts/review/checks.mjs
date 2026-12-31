// Interaction checks for the review: performs each interaction in headless Chrome against the
// running site and writes what was done, what was measured and pass/fail into <out>/report.json
// under "interaction". Works against a dev server or a production build; the guide page is checked
// only when it is served (a build with SHOW_DRAFTS=1, or development).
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
const sharp = require("sharp");
const base = process.env.REVIEW_BASE ?? "http://localhost:3120";
const reviewDir = path.resolve(process.argv[2] ?? path.join(repo, ".impeccable/review"));
const buildLabel = process.argv[3] ?? "";
const commit = execSync("git rev-parse --short HEAD", { cwd: repo }).toString().trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

async function fresh(context, route, name, { clear = true } = {}) {
  const page = await context.newPage();
  watch(page, name);
  await page.goto(base + route, { waitUntil: "load" });
  if (clear) {
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "load" });
  }
  await page.evaluate(() => document.fonts.ready);
  if (route === "/") {
    // The example to try stands below the opening and the two limits: bring it into view and let
    // its arrival finish (motion.css; the last part, the handle's nudge, ends 3.3 s after it comes
    // into view).
    await page.evaluate(() => document.querySelector(".demo")?.scrollIntoView({ block: "start", behavior: "instant" }));
    await sleep(3700);
  } else await sleep(400);
  return page;
}

// The chart's state as the page shows it: the slider, the window's edges in months (from the
// chart's custom properties), the two tiles' big numbers and the live region.
const chartState = () => {
  const slider = document.querySelector('.chart [role="slider"]');
  const chart = document.querySelector(".chart");
  const left = parseFloat(chart.style.getPropertyValue("--win-left"));
  const width = parseFloat(chart.style.getPropertyValue("--win-width"));
  return {
    valuenow: Number(slider.getAttribute("aria-valuenow")),
    valuemax: Number(slider.getAttribute("aria-valuemax")),
    valuetext: slider.getAttribute("aria-valuetext"),
    rightEdgeMonths: Math.round(((left + width) / 100) * 24 * 1000) / 1000,
    tiles: [...document.querySelectorAll(".tile__num")].map((el) => el.textContent),
    live: document.querySelector('.demo [aria-live="polite"]')?.textContent ?? "",
    pressed: [...document.querySelectorAll(".draft-toggle")].map((el) => el.getAttribute("aria-pressed")),
  };
};
// The two big figures count to a new value (AmountTween, 420 ms): read the state once they rest.
const settled = async (page) => {
  await sleep(520);
  return page.evaluate(chartState);
};
// The pieces marked to arrive when they come into view (data-seen), in page order.
const PIECES = [".try__head", ".demo", ".invoice__copy", ".sheet", ".kpo", ".rate", ".plans__copy", ".plans__cards", ".sef__copy", ".closing__panel"];
// How far the colours of a part of the window spread (the largest standard deviation of a channel):
// plain paper is close to 0, the model of the year drawn on it is not.
const pictureSpread = async (page, clip) => {
  const { channels } = await sharp(await page.screenshot({ clip })).stats();
  return Math.round(Math.max(...channels.slice(0, 3).map((channel) => channel.stdev)) * 10) / 10;
};
const onStop = (edge, today) => Math.abs(edge - Math.round(edge)) < 0.001 || Math.abs(edge - today) < 0.001;

let stillTiles = [];
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // 1. Drag the 365-day window by pointer; it settles on a stop and the readings follow.
  {
    const page = await fresh(desk, "/", "drag");
    const before = await settled(page);
    const area = await page.locator(".chart__area").boundingBox();
    const win = await page.locator(".chart__window").boundingBox();
    const column = area.width / 24;
    const x = win.x + win.width / 2;
    const y = win.y + win.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    const during = [];
    for (let i = 1; i <= 8; i++) {
      await page.mouse.move(x - (i * column * 3.4) / 8, y);
      await sleep(20);
      during.push((await page.evaluate(chartState)).rightEdgeMonths);
    }
    await page.mouse.up();
    await sleep(900);
    const after = await settled(page);
    const measured = {
      before, after, rightEdgeDuringDrag: during,
      settledOnStop: onStop(after.rightEdgeMonths, before.rightEdgeMonths),
      everyDragPositionOnStop: during.every((edge) => onStop(edge, before.rightEdgeMonths)),
    };
    add("window-drag-settles-on-stop",
      "1440x900, /: dragged the 365-day window 3.4 months left in eight pointer moves, read the window after each move, released, waited 900 ms.",
      measured,
      after.valuenow < before.valuenow && measured.settledOnStop && measured.everyDragPositionOnStop && after.valuetext !== before.valuetext && after.tiles[1] !== before.tiles[1] && after.live.length > 0);
    await csp(page, "drag");
    await page.close();
  }

  // 2. Step buttons and arrow keys.
  {
    const page = await fresh(desk, "/", "steps");
    const start = await settled(page);
    await page.getByRole("button", { name: "Pomeri okvir mesec unazad" }).click();
    await sleep(300);
    const back = await settled(page);
    await page.getByRole("button", { name: "Pomeri okvir mesec unapred" }).click();
    await sleep(300);
    const forward = await settled(page);
    await page.focus('.chart [role="slider"]');
    await page.keyboard.press("ArrowLeft");
    await sleep(200);
    const keyLeft = await settled(page);
    await page.keyboard.press("Home");
    await sleep(200);
    const keyHome = await settled(page);
    await page.keyboard.press("End");
    await sleep(200);
    const keyEnd = await settled(page);
    const forwardDisabledAtEnd = await page.getByRole("button", { name: "Pomeri okvir mesec unapred" }).isDisabled();
    add("step-buttons-and-arrow-keys",
      "1440x900, /: pressed the step-back and step-forward buttons, then focused the window and pressed ArrowLeft, Home and End.",
      { start: start.valuenow, back: back.valuenow, forward: forward.valuenow, keyLeft: keyLeft.valuenow, keyHome: keyHome.valuenow, keyEnd: keyEnd.valuenow, max: start.valuemax, forwardDisabledAtEnd, valuetextBack: back.valuetext, valuetextStart: start.valuetext },
      back.valuenow === start.valuenow - 1 && forward.valuenow === start.valuenow && forward.valuetext === start.valuetext && keyLeft.valuenow === start.valuenow - 1 && keyHome.valuenow === 0 && keyEnd.valuenow === start.valuemax && forwardDisabledAtEnd && back.tiles[1] !== start.tiles[1]);
    await csp(page, "steps");
    await page.close();
  }

  // 3. Drafts switched on and off change the totals; the state survives a reload; "Vrati primer" resets.
  {
    const page = await fresh(desk, "/", "drafts");
    const start = await settled(page);
    await page.locator(".draft-toggle").first().click();
    await sleep(300);
    const on = await settled(page);
    await page.locator(".draft-toggle").first().click();
    await sleep(300);
    const off = await settled(page);
    add("draft-toggles-change-totals",
      "1440x900, /: switched the first draft on, then off again.",
      { start, on, off },
      on.pressed[0] === "true" && on.tiles[0] !== start.tiles[0] && off.pressed[0] === "false" && off.tiles[0] === start.tiles[0] && off.tiles[1] === start.tiles[1]);

    await page.locator(".draft-toggle").nth(1).click();
    await page.getByRole("button", { name: "Pomeri okvir mesec unazad" }).click();
    await page.getByRole("button", { name: "Pomeri okvir mesec unazad" }).click();
    await sleep(400);
    const changed = await settled(page);
    const stored = await page.evaluate(() => localStorage.getItem("pausalni-prihodi:traka"));
    await page.reload({ waitUntil: "load" });
    await sleep(700);
    const reloaded = await settled(page);
    const resetButton = page.getByRole("button", { name: "Vrati primer na početne iznose" });
    const resetVisible = await resetButton.isVisible();
    await resetButton.click();
    await sleep(400);
    const reset = await settled(page);
    add("stored-state-survives-reload-and-reset",
      "1440x900, /: switched the second draft on and stepped the window back twice, reloaded the page, then pressed \"Vrati primer\".",
      { changed, stored, reloaded, resetVisible, reset, start },
      reloaded.valuenow === changed.valuenow && reloaded.valuetext === changed.valuetext && reloaded.pressed.join() === changed.pressed.join() && reloaded.tiles.join() === changed.tiles.join() && resetVisible && reset.valuenow === start.valuenow && reset.pressed.every((p) => p === "false") && reset.tiles.join() === start.tiles.join());
    await page.evaluate(() => localStorage.clear());
    await csp(page, "drafts");
    await page.close();
  }

  // 4. Touch at 390: a horizontal drag on the window moves it, a vertical swipe scrolls the page.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await fresh(context, "/", "touch");
    const cdp = await context.newCDPSession(page);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    const swipe = async (x1, y1, x2, y2, steps = 10) => {
      await touch("touchStart", x1, y1);
      for (let i = 1; i <= steps; i++) { await touch("touchMove", x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps); await sleep(16); }
      await touch("touchEnd");
      await sleep(700);
    };
    await page.locator(".chart__window").scrollIntoViewIfNeeded();
    await sleep(300);
    const win = await page.locator(".chart__window").boundingBox();
    // The page must not pan: scrollY may move a few pixels only, when a tile note appears above the
    // chart and scroll anchoring follows it (the chart's own top then moves with the layout).
    const where = () => page.evaluate(() => ({ scrollY: Math.round(scrollY), chartTop: Math.round(document.querySelector(".chart").getBoundingClientRect().top) }));
    const s0 = { ...(await settled(page)), ...(await where()) };
    const wx = win.x + win.width / 2;
    const wy = win.y + win.height / 2;
    await swipe(wx, wy, wx - 90, wy, 12);
    const s1 = { ...(await settled(page)), ...(await where()) };
    await swipe(wx, wy, wx + 4, wy - 260);
    const s2 = { ...(await settled(page)), ...(await where()) };
    add("touch-drag-window",
      "390x844 touch (CDP touch events): dragged the 365-day window 90 px left.",
      { before: s0.valuetext, after: s1.valuetext, scrollBefore: s0.scrollY, scrollAfter: s1.scrollY, chartTopBefore: s0.chartTop, chartTopAfter: s1.chartTop },
      s1.valuenow < s0.valuenow && Math.abs(s1.scrollY - s0.scrollY) < 20);
    add("touch-vertical-swipe-scrolls",
      "390x844 touch: swiped 260 px up starting on the window.",
      { before: s1.scrollY, after: s2.scrollY, valuetextBefore: s1.valuetext, valuetextAfter: s2.valuetext },
      s2.scrollY > s1.scrollY + 50 && s2.valuetext === s1.valuetext);
    await csp(page, "touch");
    await page.close();
    await context.close();
  }

  // 5. Reduced motion: the window and the meters do not glide.
  {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await fresh(context, "/", "reduced");
    const durations = await page.evaluate(() =>
      [".chart__band", ".chart__window", ".meter span", ".col__bar"].map((sel) => {
        const el = document.querySelector(sel);
        return { sel, duration: el ? getComputedStyle(el).transitionDuration : "missing" };
      }),
    );
    add("reduced-motion-no-glide",
      "prefers-reduced-motion: reduce, 1440x900, /: read the transition durations of the window band, the window, a meter and a column.",
      durations, durations.every((d) => d.duration.split(",").every((v) => parseFloat(v) <= 0.0001)));
    // Nothing waits below the screen either: every marked piece is simply there.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await sleep(300);
    const still = await page.evaluate(() => ({
      pieces: document.querySelectorAll("[data-seen]").length,
      waiting: document.querySelectorAll('[data-seen="wait"]').length,
      arrived: document.querySelectorAll('[data-seen="in"]').length,
      tiles: [...document.querySelectorAll(".tile__num")].map((el) => el.textContent),
    }));
    stillTiles = still.tiles;
    add("reduced-motion-nothing-waits",
      "prefers-reduced-motion: reduce, 1440x900, /: jumped to the bottom and counted the marked pieces still waiting to arrive.",
      still, still.pieces === PIECES.length && still.waiting === 0 && still.arrived === 0);
    // The model of the year stands still behind the opening, and the two limits are an ordinary section.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await sleep(1200);
    const standing = await page.evaluate(() => {
      const stage = document.querySelector(".stage");
      const scene = document.querySelector(".stage__scene").getBoundingClientRect();
      const tags = [...document.querySelectorAll(".tag--cap, .tag--days")];
      const cap = document.querySelector(".cap--year").getBoundingClientRect();
      return {
        scene: document.documentElement.getAttribute("data-scene"),
        live: stage.classList.contains("is-live"),
        sceneHeight: Math.round(scene.height),
        window: innerHeight,
        namesShown: tags.filter((tag) => getComputedStyle(tag).opacity === "1").length,
        stageHeightInWindows: Math.round((stage.offsetHeight / innerHeight) * 10) / 10,
        limitCardWidth: Math.round(cap.width),
      };
    });
    const standingPicture = await pictureSpread(page, { x: 0, y: 500, width: 1440, height: 380 });
    add("reduced-motion-model-stands",
      "prefers-reduced-motion: reduce, 1440x900, /: at the top, read the scene's state, its size, the names shown in it, and how far the colours of the lower part of the first screen spread (a drawn model is dark on paper).",
      { ...standing, pictureSpread: standingPicture },
      standing.scene === "still" && standing.live && standing.sceneHeight <= standing.window && standing.namesShown === 3 && standing.stageHeightInWindows < 2.6 && standing.limitCardWidth > 400 && standingPicture > 12);
    await page.close();
    await context.close();
  }

  // 5b. Motion allowed: the model of the year is drawn behind the opening, scrolling adds each limit
  // up to the figure its words quote, the example to try counts in when it arrives, and the pieces
  // further down wait below the screen and arrive when scrolled to.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    watch(page, "motion");
    await page.goto(base + "/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    // the camera's own way down takes 4.6 s
    await sleep(5600);
    const atTop = await page.evaluate(() => ({
      scene: document.documentElement.getAttribute("data-scene"),
      live: document.querySelector(".stage").classList.contains("is-live"),
      namesShown: [...document.querySelectorAll(".tag--cap, .tag--days")].filter((tag) => getComputedStyle(tag).opacity === "1").length,
      sumsShown: [...document.querySelectorAll(".tag--sum")].filter((tag) => getComputedStyle(tag).opacity === "1").length,
      running: document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity).length,
      seen: [...document.querySelectorAll("[data-seen]")].map((el) => `${el.className.split(" ")[0]}:${el.getAttribute("data-seen")}`),
    }));
    const picture = await pictureSpread(page, { x: 0, y: 500, width: 1440, height: 380 });
    // Each limit's words in the middle of the window: the tower's running sum ends on the figure they quote.
    const sums = [];
    for (const [cap, tag] of [[".cap--year", ".tag--sum:not(.tag--sum-days)"], [".cap--days", ".tag--sum-days"]]) {
      await page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: "center", behavior: "instant" }), cap);
      await sleep(2600);
      sums.push(await page.evaluate(([capSel, tagSel]) => {
        const sum = document.querySelector(tagSel);
        const words = document.querySelector(`${capSel} .cap__example`).textContent;
        return { cap: capSel, onTower: sum.textContent, shown: getComputedStyle(sum).opacity === "1", quoted: words.includes(`${sum.textContent} RSD`), words: words.slice(0, 90) };
      }, [cap, tag]));
    }
    // The example to try counts in and ends on the figures it shows without motion.
    await page.evaluate(() => document.querySelector(".demo").scrollIntoView({ block: "start", behavior: "instant" }));
    await sleep(3700);
    const example = await page.evaluate(() => ({
      seen: document.querySelector(".demo").getAttribute("data-seen"),
      tiles: [...document.querySelectorAll(".tile__num")].map((el) => el.textContent),
      running: document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity).length,
    }));
    const arrivals = [];
    for (const sel of PIECES.filter((sel) => sel !== ".demo" && sel !== ".try__head")) {
      await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center", behavior: "instant" }), sel);
      await sleep(1900);
      arrivals.push(await page.evaluate((s) => {
        const el = document.querySelector(s);
        const parts = [el, ...el.querySelectorAll("tbody tr, .rate__sum > *, .rate__counts li, .plan, :scope > *")];
        return { sel: s, seen: el.getAttribute("data-seen"), hidden: parts.filter((part) => parseFloat(getComputedStyle(part).opacity) < 0.99).length };
      }, sel));
    }
    add("motion-model-sums-and-arrivals",
      "1440x900, /, motion allowed: after the camera's own way read the scene's state, the names in it and the spread of colours in the lower part of the first screen; scrolled each limit's words to the middle and read the running sum on its tower against the figure the words quote; scrolled to the example and read its figures after its arrival; then scrolled each marked piece to the middle, waited 1.9 s, and read its mark and the opacity of its parts.",
      { atTop, pictureSpread: picture, sums, example, stillTiles, arrivals },
      atTop.scene === "on" && atTop.live && atTop.namesShown === 3 && atTop.sumsShown === 0 && atTop.running === 0 && picture > 12 &&
        atTop.seen.length === PIECES.length && atTop.seen.every((mark) => mark.endsWith(":wait")) &&
        sums.every((sum) => sum.shown && sum.quoted) &&
        example.seen === "in" && example.running === 0 && example.tiles.join() === stillTiles.join() &&
        arrivals.every((a) => a.seen === "in" && a.hidden === 0));
    await csp(page, "motion");
    await page.close();
    await context.close();
  }

  // 6. JavaScript off: the home page is complete and the calculator computes on the server.
  {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(base + "/", { waitUntil: "load" });
    const home = await page.evaluate(() => ({
      h1: document.querySelector("h1")?.textContent,
      tiles: [...document.querySelectorAll(".tile__num")].map((el) => el.textContent),
      columns: document.querySelectorAll(".chart__cols .col").length,
      bars: [...document.querySelectorAll(".chart__cols .col__bar")].filter((el) => parseFloat(el.style.height) > 0).length,
      slider: Boolean(document.querySelector('.chart [role="slider"]')),
      drafts: document.querySelectorAll(".draft-toggle").length,
      signUpHref: document.querySelector(".hero__actions a.btn--primary")?.getAttribute("href"),
      invoiceLink: document.querySelector(".sheet__paper")?.getAttribute("href"),
      plans: document.querySelectorAll(".plan").length,
      questions: document.querySelectorAll(".faq__item").length,
      contactForm: Boolean(document.querySelector("form.contact")),
      closing: Boolean(document.querySelector(".closing__panel a.btn--ink")),
      waiting: document.querySelectorAll('[data-seen="wait"]').length,
      scene: document.documentElement.getAttribute("data-scene"),
      sceneShown: getComputedStyle(document.querySelector(".stage__scene")).display !== "none",
      limits: [...document.querySelectorAll(".cap__figure")].map((el) => el.textContent),
      limitWords: [...document.querySelectorAll(".cap__example")].filter((el) => /\d\.\d{3}\.\d{3} RSD/.test(el.textContent)).length,
    }));
    add("no-javascript-home",
      "JavaScript disabled, 1440x900: loaded / and read the server HTML.",
      home,
      home.h1 && home.tiles.length === 2 && home.columns === 24 && home.bars > 10 && home.slider && home.drafts === 3 && home.signUpHref && home.invoiceLink && home.plans === 2 && home.questions > 0 && home.contactForm && home.closing && home.waiting === 0 && home.scene === null && !home.sceneShown && home.limits.join() === "6.000.000,8.000.000" && home.limitWords === 2);
    await page.goto(base + "/kalkulator", { waitUntil: "load" });
    const jsButtonsHidden = await page.evaluate(() => [...document.querySelectorAll(".calc__buttons .js-only")].every((el) => !el.getBoundingClientRect().width));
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
      tiles: [...document.querySelectorAll(".tile__num")].map((el) => el.textContent),
    }));
    add("no-javascript-calculator",
      "JavaScript disabled: filled two invoice rows (250.000 RSD domestic; 1.800 EUR at 117,2 to a foreign client, not counted for 8M) and submitted the form (GET).",
      { ...calc, jsButtonsHidden },
      calc.query.includes("d0=") && calc.results.some((t) => /460\.960/.test(t)) && calc.tiles.length === 2 && jsButtonsHidden);
    await page.close();
    await context.close();
  }

  // 7. The calculator: rows kept in this browser; the example and the window drive the reference day.
  {
    const page = await fresh(desk, "/kalkulator", "calc");
    await page.locator('input[name="d0"]').fill("2026-05-05");
    await page.locator('input[name="a0"]').fill("333.000");
    await sleep(400);
    await page.reload({ waitUntil: "load" });
    await sleep(600);
    const kept = await page.evaluate(() => ({
      date: document.querySelector('input[name="d0"]').value,
      amount: document.querySelector('input[name="a0"]').value,
      yearTile: document.querySelector(".tile__num")?.textContent,
      stored: localStorage.getItem("pausalni-prihodi:kalkulator")?.slice(0, 80),
    }));
    add("calculator-rows-kept",
      "1440x900: typed a row (5. 5. 2026, 333.000) on /kalkulator, reloaded the page.",
      kept, kept.date === "2026-05-05" && /333/.test(kept.amount) && Boolean(kept.stored));

    await page.getByRole("button", { name: "Učitaj primer" }).click();
    await sleep(500);
    const loaded = await page.evaluate(() => ({ day: document.querySelector("#calc-do").value, tiles: [...document.querySelectorAll(".tile__num")].map((el) => el.textContent), rows: document.querySelectorAll(".calc__row").length }));
    const chartBefore = await settled(page);
    await page.getByRole("button", { name: "Pomeri okvir mesec unazad" }).click();
    await sleep(400);
    const stepped = await page.evaluate(() => ({ day: document.querySelector("#calc-do").value, rolling: document.querySelectorAll(".calc__block-title")[1]?.textContent }));
    const chartAfter = await settled(page);
    add("calculator-example-and-window",
      "1440x900, /kalkulator: pressed \"Učitaj primer\", then stepped the window one month back.",
      { loaded, stepped, valuenowBefore: chartBefore.valuenow, valuenowAfter: chartAfter.valuenow, rightEdgeAfter: chartAfter.rightEdgeMonths },
      loaded.rows > 3 && loaded.tiles[0] !== "6.000.000" && /\d{4}-\d{2}-(28|29|30|31)$/.test(stepped.day) && stepped.day < loaded.day && chartAfter.valuenow === chartBefore.valuenow - 1 && Math.abs(chartAfter.rightEdgeMonths - Math.round(chartAfter.rightEdgeMonths)) < 0.001);
    await page.evaluate(() => localStorage.clear());
    await csp(page, "calc");
    await page.close();
  }

  // 8. No horizontal overflow on any page at five widths.
  {
    const guide = (await (await fetch(base + "/vodici/limiti-za-pausalce")).status) === 200;
    const routes = ["/", "/cene", "/kalkulator", "/vodici", ...(guide ? ["/vodici/limiti-za-pausalce"] : []), "/refund", "/terms", "/privacy", "/cookies", "/nepostoji"];
    for (const route of routes) {
      const measured = {};
      for (const width of [320, 390, 1280, 1440, 1600]) {
        const page = await desk.newPage();
        watch(page, `overflow${route}${width}`);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(base + route, { waitUntil: "load" });
        await sleep(250);
        if (route === "/kalkulator") {
          await page.getByRole("button", { name: "Učitaj primer" }).click();
          await sleep(300);
        }
        measured[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        await page.evaluate(() => localStorage.clear());
        await page.close();
      }
      add(`no-horizontal-overflow ${route}`,
        `Loaded ${route} at 320, 390, 1280, 1440 and 1600 px wide${route === "/kalkulator" ? " with the example loaded" : ""}; measured scrollWidth minus the viewport width.`,
        measured, Object.values(measured).every((v) => v <= 0));
    }
  }

  // 9. Focus is visible on every stop of the keyboard path, on the home page and the calculator.
  for (const [route, stops] of [["/", 40], ["/kalkulator", 30], ["/cene", 20]]) {
    const page = await fresh(desk, route, `focus${route}`);
    const seen = [];
    for (let i = 0; i < stops; i++) {
      await page.keyboard.press("Tab");
      seen.push(await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const ring = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
        const name = `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""} ${(el.getAttribute("aria-label") || el.textContent || el.name || "").trim().slice(0, 30)}`;
        return { name, focusVisible: el.matches(":focus-visible"), ring, outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}` };
      }));
    }
    const stopsSeen = seen.filter(Boolean);
    const missing = stopsSeen.filter((s) => !s.ring);
    add(`focus-visible ${route}`,
      `1440x900, ${route}: pressed Tab ${stops} times and read the focused element's outline each time (it must be at least 2 px and not "none").`,
      { stops: stopsSeen.length, missing, first: stopsSeen.slice(0, 6) },
      stopsSeen.length > 5 && missing.length === 0);
    await page.close();
  }

  // 10. Body text contrast: the running text styles against their actual backgrounds.
  {
    const results = {};
    for (const route of ["/", "/cene", "/kalkulator", "/refund"]) {
      const page = await fresh(desk, route, `contrast${route}`);
      results[route] = await page.evaluate(() => {
        const parse = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { rgb: m.slice(0, 3), a: m[3] ?? 1 }; };
        const lum = (rgb) => {
          const [r, g, b] = rgb.map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
        const background = (el) => {
          for (let node = el; node; node = node.parentElement) {
            const bg = parse(getComputedStyle(node).backgroundColor);
            if (bg.a > 0.5) return bg.rgb;
          }
          return [255, 255, 255];
        };
        const selectors = ["p", "li", "dd", "td", "th", "summary", "label", "figcaption", "a", "time", "legend", "span.tile__cap", "span.chip"];
        const low = [];
        let counted = 0;
        for (const el of document.querySelectorAll(selectors.join(","))) {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height || el.closest(".sr-only, [aria-hidden='true']")) continue;
          if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          const style = getComputedStyle(el);
          const fg = parse(style.color);
          const bg = background(el);
          const value = ratio(fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a)), bg);
          counted++;
          const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700);
          if (value < (large ? 3 : 4.5)) low.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${el.textContent.trim().slice(0, 30)}" ${value}`);
        }
        return { counted, low: low.slice(0, 12), lowCount: low.length };
      });
      await page.close();
    }
    add("text-contrast",
      "1440x900: for every visible text element on /, /cene, /kalkulator and /refund, computed the contrast of its colour against the first opaque background behind it (4.5:1, or 3:1 for large text).",
      results, Object.values(results).every((r) => r.counted > 20 && r.lowCount === 0));
  }

  // 11. The invoice sample opens at full size.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    watch(page, "invoice");
    await page.goto(base + "/", { waitUntil: "load" });
    const info = await page.evaluate(() => {
      const link = document.querySelector(".sheet__paper");
      const img = link.querySelector("img");
      return { href: link.getAttribute("href"), name: link.getAttribute("aria-label"), altLength: img.alt.length };
    });
    const res = await page.request.get(base + info.href);
    info.status = res.status();
    info.contentType = res.headers()["content-type"];
    await page.locator(".sheet__paper").scrollIntoViewIfNeeded();
    const box = await page.locator(".sheet__paper").boundingBox();
    await Promise.all([page.waitForURL((u) => u.pathname === info.href), page.touchscreen.tap(box.x + box.width * 0.7, box.y + box.height * 0.8)]);
    info.afterTap = await page.evaluate(() => ({ path: location.pathname, naturalWidth: document.images[0]?.naturalWidth }));
    add("invoice-sample-opens-full-size",
      "390x844 touch: read the invoice sample's link and image, fetched the link target, tapped the sample.",
      info,
      info.status === 200 && /image\/webp/.test(info.contentType ?? "") && info.afterTap.naturalWidth > 1000 && info.altLength > 300 && /punoj veli/.test(info.name ?? ""));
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
