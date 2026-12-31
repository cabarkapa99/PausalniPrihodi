import { clamp01, span } from "./curve";
import { ENDS, poseAt, RESTS } from "./pose";
import { openWorld, type Anchor, type SceneData, type SceneState } from "./world";

/**
 * Runs the model of the year behind the opening of the home page. The camera comes down to the
 * table by itself, once, while the months grow and the glass case and the posts arrive; from there
 * the page's scrolling takes it to the calendar year and to the 365 days, and each is added up
 * under its post as its words pass. The canvas stays in the window for that stretch of the page and
 * is drawn only while it is seen and something has changed.
 */

/** Seconds of the camera's own way down. */
const GLIDE = 4.6;
/** Seconds in which the camera makes up two thirds of its way to where the page has been scrolled. */
const FOLLOW = 0.16;
/** Pixels a frame may have. */
const MOST_PIXELS = 3.2e6;

export type Running = { stop: () => void };

export type SceneLabels = {
  yearCap: HTMLElement;
  windowCap: HTMLElement;
  yearSum: HTMLElement;
  windowSum: HTMLElement;
  slab: HTMLElement;
};

export type SceneParts = {
  /** The stretch of the page the canvas stays in the window for. */
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  labels: SceneLabels;
  /** The opening's words: the row of months stays clear of them. */
  words: HTMLElement;
  /** The words that pass over the model, in order: the introduction, the year, the 365 days. */
  steps: HTMLElement[];
  data: SceneData;
  amount: (dinars: number) => string;
  /** The visitor asked for less motion: the model stands as it rests, and nothing follows the page. */
  standing: boolean;
  /** The graphics card was taken away. */
  lost: () => void;
};

const ease = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export function startScene({ host, canvas, labels, words, steps, data, amount, standing, lost }: SceneParts): Running | null {
  const world = openWorld(canvas, data);
  if (!world) return null;

  const ends = new AbortController();
  const { signal } = ends;
  let width = 1;
  let height = 1;
  let upright = false;
  let quality = 1;
  let frame = 0;
  let last = 0;
  let slow = 0;
  let inView = true;
  let gone = false;
  /** Where each step's words stand in the middle of the window, in windows scrolled. */
  let way: [scrolled: number, at: number][] = [];
  /** 0 .. 1 of the camera's own way. A reader who arrives further down the page has no need of it. */
  let glide = standing || -host.getBoundingClientRect().top > 60 ? 1 : 0;
  /** What scrolling has added, followed softly. */
  let sunk = 0;
  let drawn = { glide: -1, sunk: -1 };
  /** How the resting view is changed to keep the row under the opening's words: further off, and lower in the window. */
  let fit = { far: 1, down: 0 };

  /** The camera at `at`: the way's own pose, fitted to this window while the opening is in it. */
  const poseFor = (at: number) => {
    const pose = poseAt(at, upright);
    const weight = 1 - span(at, RESTS, RESTS + 0.5);
    return weight > 0 ? { ...pose, dist: pose.dist * (1 + (fit.far - 1) * weight), down: pose.down + fit.down * weight } : pose;
  };
  let stale = true;

  const measure = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    upright = width < 760 || height > width * 1.05;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (width * height))) * quality;
    world.resize(width, height, ratio);
    // The row at rest has to fit between the opening's words and the lower edge of the window: the
    // camera steps back until it does, and the picture moves down to start under the words.
    const top = host.getBoundingClientRect().top;
    const under = words.getBoundingClientRect().bottom - top + 28;
    const floor = height - 14;
    const rest = poseAt(RESTS, upright);
    fit = { far: 1, down: 0 };
    for (let far = 1; far <= 2.2; far += 0.06) {
      const seen = world.probe({ ...rest, dist: rest.dist * far }, upright);
      const down = Math.max(0, under - seen.top);
      fit = { far, down: down / height };
      if (seen.bottom + down <= floor || seen.bottom - seen.top <= floor - under) break;
    }
    // A window with no room left under the words opens without the model: it stands below the
    // lower edge and comes up with the first scrolling.
    if (floor - under < 150) {
      const seen = world.probe(rest, upright);
      fit = { far: 1, down: Math.max(0, height + 40 - seen.top) / height };
    }
    // A step's words stand in the middle of the window when its card does.
    const middle = (step: HTMLElement) => {
      const card = step.querySelector<HTMLElement>(".cap") ?? step;
      return (card.getBoundingClientRect().top - top + card.offsetHeight / 2 - height / 2) / height;
    };
    const [intro, year, days] = steps.map(middle);
    const end = host.offsetHeight / height - 1;
    way = [
      [0, RESTS],
      [intro, 1.45],
      [year - 0.12, 2],
      [year + 0.3, 2.1],
      [days - 0.12, 3],
      [Math.min(days + 0.4, end - 0.05), 3.12],
      [end + 0.5, ENDS],
    ];
    stale = true;
  };

  const target = () => {
    if (standing) return 0;
    const scrolled = -host.getBoundingClientRect().top / height;
    if (scrolled <= 0) return 0;
    for (let i = 1; i < way.length; i++) {
      const [[s0, a0], [s1, a1]] = [way[i - 1], way[i]];
      if (scrolled < s1) return a0 + ((scrolled - s0) / Math.max(1e-6, s1 - s0)) * (a1 - a0) - RESTS;
    }
    return ENDS - RESTS;
  };

  const place = (el: HTMLElement, at: Anchor) => {
    el.style.opacity = at.shown ? "1" : "0";
    if (at.shown) el.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
  };
  const sums = { year: "", days: "" };

  const draw = () => {
    const at = ease(glide) * RESTS + sunk;
    const state: SceneState = {
      grow: span(glide, 0.04, 0.66),
      posts: span(glide, 0.34, 0.8),
      // The case steps aside while the calendar year is added up: that sum is not about it.
      slab: Math.min(span(glide, 0.66, 1), 1 - span(at, 1.4, 1.62) + span(at, 2.2, 2.4)),
      windowEnd: data.restEnd + (data.storyEnd - data.restEnd) * span(at, 2.26, 2.68),
      stackYear: span(at, 1.52, 2) * (1 - span(at, 2.12, 2.42)),
      stackWindow: span(at, 2.6, 3),
    };
    const anchors = world.draw(poseFor(at), state);
    place(labels.yearCap, anchors.yearCap);
    place(labels.windowCap, anchors.windowCap);
    place(labels.slab, anchors.slab);
    place(labels.yearSum, anchors.yearSum);
    place(labels.windowSum, anchors.windowSum);
    // Whole thousands while the blocks are on their way, the exact sum once they stand.
    const text = (value: number, done: boolean) => amount(done ? Math.round(value) : Math.round(value / 1000) * 1000);
    const year = text(anchors.yearSum.amount, state.stackYear >= 1);
    const days = text(anchors.windowSum.amount, state.stackWindow >= 1);
    if (year !== sums.year) labels.yearSum.textContent = sums.year = year;
    if (days !== sums.days) labels.windowSum.textContent = sums.days = days;
    drawn = { glide, sunk };
    stale = false;
  };

  const tick = (now: number) => {
    frame = 0;
    const between = now - last;
    const dt = Math.min(0.05, between / 1000);
    last = now;
    const to = target();
    // Scrolling does not wait for the camera's own way: that hurries to its end.
    if (glide < 1) glide = Math.min(1, glide + (dt / GLIDE) * (1 + 8 * Math.min(1, to * 3)));
    sunk += (to - sunk) * (1 - Math.exp(-dt / FOLLOW));
    if (Math.abs(to - sunk) < 0.0004) sunk = to;
    const moved = stale || glide !== drawn.glide || sunk !== drawn.sunk;
    if (moved) {
      draw();
      // A device that cannot keep up gets fewer pixels rather than fewer pictures.
      slow = between > 24 && between < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24 && quality > 0.5) {
        slow = 0;
        quality *= 0.8;
        measure();
      }
    }
    wake();
  };
  const wake = () => {
    if (frame || !inView || gone || signal.aborted || (standing && !stale)) return;
    if (performance.now() - last > 100) last = performance.now() - 16;
    frame = requestAnimationFrame(tick);
  };

  measure();
  sunk = target();
  draw();
  wake();

  const seen = new IntersectionObserver(([entry]) => {
    inView = !!entry?.isIntersecting;
    if (inView) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  seen.observe(host);
  const sized = new ResizeObserver(() => {
    measure();
    draw();
  });
  sized.observe(canvas);
  sized.observe(host);

  // The words on the table are drawn with the page's typeface, which may arrive after the model.
  document.fonts?.ready.then(() => {
    if (signal.aborted) return;
    world.letter();
    stale = true;
    wake();
  });

  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      gone = true;
      lost();
    },
    { signal },
  );

  return {
    stop() {
      ends.abort();
      seen.disconnect();
      sized.disconnect();
      cancelAnimationFrame(frame);
      world.dispose();
    },
  };
}
