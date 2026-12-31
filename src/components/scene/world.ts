import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { clamp01, easeOut, lerp } from "./curve";
import type { Pose } from "./pose";

/**
 * The model of the example year: twenty-four months standing in a row as blocks (dark for domestic
 * clients, grey on top for foreign companies), the 365 days as an orange glass case over twelve of
 * them, and two posts at the end of the row, one for each limit, with a ceiling at the limit's
 * height. A limit is a sum, so the model adds up by moving: the blocks leave their months and stack
 * under their post. Stacked, a block is wider and lower (the same volume), so that a tower of
 * twelve months fits in the picture.
 *
 * Units: one month is 1 wide along x; the row runs from x = 0 to 24; y is up; the camera stands on
 * the +z side.
 */

export type SceneMonth = { label: string; domestic: number; foreign: number };

export type SceneData = {
  months: SceneMonth[];
  /** The calendar year, as months of the row: [from, to). */
  year: { from: number; to: number };
  /** Labels on the table under each year of the row: [first month, last month + 1, text]. */
  years: [number, number, string][];
  /** Right edge of the 365 days at rest (today), in months from the start of the row. */
  restEnd: number;
  /** Right edge of the 365 days that the story adds up. */
  storyEnd: number;
  fontFamily: string;
  /** The page's tokens, as CSS colours: --ink, --ink-3, --accent, --line-strong. */
  colors: { ink: string; label: string; accent: string; line: string };
};

export type SceneState = {
  /** 0 .. 1: the blocks have grown out of the table. */
  grow: number;
  /** 0 .. 1: the two posts stand. */
  posts: number;
  /** 0 .. 1: the glass case is there. */
  slab: number;
  /** Right edge of the glass case, in months. */
  windowEnd: number;
  /** 0 .. 1: the calendar year is stacked under its post. */
  stackYear: number;
  /** 0 .. 1: the 365 days are stacked under theirs. */
  stackWindow: number;
};

export type Anchor = { x: number; y: number; shown: boolean };
export type Anchors = {
  yearCap: Anchor;
  windowCap: Anchor;
  yearSum: Anchor & { amount: number };
  windowSum: Anchor & { amount: number };
  slab: Anchor;
};

export type World = {
  resize: (width: number, height: number, ratio: number) => void;
  draw: (pose: Pose, state: SceneState) => Anchors;
  /**
   * Where the model would stand in the window from `pose`, in CSS pixels from its top: the highest
   * point of the glass case at rest (or of the posts' names, where the posts stand under the words
   * too), and the lower edge of the words on the table.
   */
  probe: (pose: Pose, withPosts: boolean) => { top: number; bottom: number };
  /** The words on the table, drawn again (the typeface has arrived). */
  letter: () => void;
  dispose: () => void;
};

/** Foreign invoices, as in the chart (chart.css); the pole of a post. The other colours are the page's own tokens. */
const GREY = 0xa3a8b1;
const POLE = 0xc9c9c1;

const BLOCK = 0.6;
/** Height of a million dinars standing in its month. */
const PER_MILLION = 2;
/** A stacked block is this much wider each way, and lower by its square. */
const WIDER = 1.75;
const TOWER = BLOCK * WIDER;
const PER_MILLION_STACKED = PER_MILLION / (WIDER * WIDER);
const YEAR_AT = 25.5;
const WINDOW_AT = 27.7;
const YEAR_LIMIT = 6;
const WINDOW_LIMIT = 8;
const SLAB = { height: 2.5, depth: 1.04, months: 12 };
/** The words lie on the table and are seen from low down, so they are drawn taller than wide, as on a road. */
const TABLE = { from: -1, to: 25, near: 0.5, far: 2.9, perUnit: 157.5, stretch: 1.75 };

type Piece = {
  mesh: Mesh;
  /** The block this one stands on in its month. */
  under: Piece | null;
  /** How far it has gone to a tower in this frame, 0 .. 1. */
  going: number;
  month: number;
  amount: number;
  height: number;
  bottom: number;
  /** Place in the tower of the year, and the height it stands on there. */
  year: { order: number; bottom: number } | null;
  window: { order: number; bottom: number } | null;
};

/** Twelve thin bars along the edges of a box that stands on the table, centred on x and z. */
function edges(length: number, height: number, depth: number, thick: number, material: MeshBasicMaterial): Group {
  const group = new Group();
  const bar = (sx: number, sy: number, sz: number, x: number, y: number, z: number) => {
    const mesh = new Mesh(new BoxGeometry(sx, sy, sz), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
  };
  for (const y of [0, height]) for (const z of [-depth / 2, depth / 2]) bar(length, thick, thick, 0, y, z);
  for (const x of [-length / 2, length / 2]) for (const z of [-depth / 2, depth / 2]) bar(thick, height, thick, x, height / 2, z);
  for (const x of [-length / 2, length / 2]) for (const y of [0, height]) bar(thick, thick, depth, x, y, 0);
  return group;
}

export function openWorld(canvas: HTMLCanvasElement, data: SceneData): World | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const INK = new Color(data.colors.ink);
  const ORANGE = new Color(data.colors.accent);

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 1, 200);
  let size = { width: 1, height: 1 };

  // Light from the upper left, a little behind: tops are lit, the faces towards the reader stay dark
  // ink, and shadows fall to the right and towards the reader.
  scene.add(new HemisphereLight(0xffffff, 0xdcdcd4, 1.5));
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(14 - 7, 16, -5);
  sun.target.position.set(14, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 2048);
  sun.shadow.camera.left = -19;
  sun.shadow.camera.right = 19;
  sun.shadow.camera.top = 9;
  sun.shadow.camera.bottom = -9;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  // The table is the page itself: only the shadows are drawn on it.
  const table = new Mesh(new PlaneGeometry(120, 60), new ShadowMaterial({ color: new Color(data.colors.ink), opacity: 0.2 }));
  table.rotation.x = -Math.PI / 2;
  table.position.set(14, 0, 0);
  table.receiveShadow = true;
  scene.add(table);

  const ink = new MeshStandardMaterial({ color: INK, roughness: 0.58, metalness: 0 });
  const grey = new MeshStandardMaterial({ color: GREY, roughness: 0.7, metalness: 0 });

  // The blocks ------------------------------------------------------------------------------
  const pieces: Piece[] = [];
  data.months.forEach((month, index) => {
    let bottom = 0;
    let under: Piece | null = null;
    for (const [amount, material] of [
      [month.domestic, ink],
      [month.foreign, grey],
    ] as const) {
      if (amount <= 0) continue;
      const height = (amount / 1e6) * PER_MILLION;
      const mesh = new Mesh(new RoundedBoxGeometry(BLOCK, height, BLOCK, 3, Math.min(0.035, height / 3)), material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      const piece: Piece = { mesh, under, going: 0, month: index, amount, height, bottom, year: null, window: null };
      pieces.push(piece);
      under = piece;
      bottom += height;
    }
  });
  const stackUp = (chosen: Piece[], key: "year" | "window") => {
    let bottom = 0;
    chosen.forEach((piece, order) => {
      piece[key] = { order, bottom };
      bottom += (piece.amount / 1e6) * PER_MILLION_STACKED;
    });
    return { count: chosen.length, total: chosen.reduce((sum, piece) => sum + piece.amount, 0) };
  };
  const inYear = stackUp(
    pieces.filter((piece) => piece.month >= data.year.from && piece.month < data.year.to),
    "year",
  );
  // Only what was invoiced to domestic clients counts in the 365 days: the grey blocks stay.
  const inWindow = stackUp(
    pieces.filter(
      (piece) => piece.mesh.material === ink && piece.month >= data.storyEnd - SLAB.months && piece.month < data.storyEnd,
    ),
    "window",
  );

  // The posts -------------------------------------------------------------------------------
  const post = (x: number, millions: number, cap: Color) => {
    const height = millions * PER_MILLION_STACKED;
    const group = new Group();
    const pole = new Mesh(new BoxGeometry(0.07, height, 0.07), new MeshStandardMaterial({ color: POLE, roughness: 0.8 }));
    pole.position.set(0, height / 2, -TOWER / 2 - 0.16);
    pole.castShadow = true;
    const ceiling = new Mesh(
      new RoundedBoxGeometry(TOWER + 0.5, 0.07, TOWER + 0.5, 2, 0.03),
      new MeshStandardMaterial({ color: cap, roughness: 0.6 }),
    );
    ceiling.position.set(0, height + 0.035, -0.02);
    ceiling.castShadow = true;
    const foot = new Mesh(new RoundedBoxGeometry(TOWER + 0.22, 0.03, TOWER + 0.22, 2, 0.014), new MeshStandardMaterial({ color: 0xdedfd8, roughness: 0.9 }));
    foot.position.set(0, 0.015, 0);
    foot.receiveShadow = true;
    group.add(pole, ceiling, foot);
    group.position.set(x, 0, 0);
    scene.add(group);
    return { group, pole, ceiling, height };
  };
  const yearPost = post(YEAR_AT, YEAR_LIMIT, INK);
  const windowPost = post(WINDOW_AT, WINDOW_LIMIT, ORANGE);

  // The glass case over the 365 days --------------------------------------------------------
  const slab = new Group();
  const glass = new MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.08, depthWrite: false });
  const body = new Mesh(new BoxGeometry(SLAB.months, SLAB.height, SLAB.depth), glass);
  body.position.y = SLAB.height / 2;
  body.renderOrder = 3;
  const rim = new MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 1 });
  const frame = edges(SLAB.months, SLAB.height, SLAB.depth, 0.035, rim);
  const floorTint = new MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.1, depthWrite: false });
  const floor = new Mesh(new PlaneGeometry(SLAB.months, SLAB.depth), floorTint);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.006;
  floor.renderOrder = 1;
  slab.add(floor, body, frame);
  scene.add(slab);

  // The words on the table: the months under their blocks, the years under those ------------
  const sheet = document.createElement("canvas");
  sheet.width = Math.round((TABLE.to - TABLE.from) * TABLE.perUnit);
  sheet.height = Math.round((TABLE.far - TABLE.near) * TABLE.perUnit);
  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  const words = new Mesh(
    new PlaneGeometry(TABLE.to - TABLE.from, TABLE.far - TABLE.near),
    new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  words.rotation.x = -Math.PI / 2;
  words.position.set((TABLE.from + TABLE.to) / 2, 0.004, (TABLE.near + TABLE.far) / 2);
  words.renderOrder = 2;
  scene.add(words);

  const letter = () => {
    const pen = sheet.getContext("2d");
    if (!pen) return;
    const u = TABLE.perUnit;
    const at = (month: number) => (month - TABLE.from) * u;
    pen.clearRect(0, 0, sheet.width, sheet.height);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const k = TABLE.stretch;
    const write = (text: string, x: number, y: number) => {
      pen.save();
      pen.translate(x, y);
      pen.scale(1, k);
      pen.fillText(text, 0, 0);
      pen.restore();
    };
    pen.font = `600 ${Math.round(0.25 * u)}px ${data.fontFamily}`;
    data.months.forEach((month, index) => {
      pen.fillStyle = data.colors.label;
      write(month.label, at(index + 0.5), 0.36 * u);
    });
    pen.font = `750 ${Math.round(0.34 * u)}px ${data.fontFamily}`;
    pen.lineWidth = Math.max(2, 0.02 * u);
    pen.strokeStyle = data.colors.line;
    pen.fillStyle = data.colors.ink;
    for (const [from, to, text] of data.years) {
      const y = 1.5 * u;
      const half = pen.measureText(text).width / 2 + 0.24 * u;
      const middle = at((from + to) / 2);
      pen.beginPath();
      pen.moveTo(at(from + 0.2), y - 0.42 * u);
      pen.lineTo(at(from + 0.2), y);
      pen.lineTo(middle - half, y);
      pen.moveTo(middle + half, y);
      pen.lineTo(at(to - 0.2), y);
      pen.lineTo(at(to - 0.2), y - 0.42 * u);
      pen.stroke();
      write(text, middle, y);
    }
    texture.needsUpdate = true;
  };
  letter();

  const point = new Vector3();
  const project = (x: number, y: number, z: number, shown = true): Anchor => {
    point.set(x, y, z).project(camera);
    return {
      x: (point.x * 0.5 + 0.5) * size.width,
      y: (-point.y * 0.5 + 0.5) * size.height,
      shown: shown && point.z < 1 && Math.abs(point.x) < 1.2 && Math.abs(point.y) < 1.2,
    };
  };

  /** One block's way to its place in a tower: 0 .. 1 for the whole stack, later blocks set off later. */
  const flight = (all: number, order: number, count: number) => {
    const start = count > 1 ? (order / (count - 1)) * 0.6 : 0;
    const t = clamp01((all - start) / 0.4);
    return t * t * (3 - 2 * t);
  };

  const aim = (pose: Pose) => {
    const flat = Math.cos(pose.pitch) * pose.dist;
    camera.position.set(pose.x + Math.sin(pose.yaw) * flat, pose.y + Math.sin(pose.pitch) * pose.dist, pose.z + Math.cos(pose.yaw) * flat);
    camera.lookAt(pose.x, pose.y, pose.z);
    camera.setViewOffset(size.width, size.height, -pose.right * size.width, -pose.down * size.height, size.width, size.height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  return {
    probe(pose, withPosts) {
      aim(pose);
      const from = data.restEnd - SLAB.months;
      const names = withPosts ? project(WINDOW_AT - TOWER, windowPost.height, -TOWER).y - 52 : Infinity;
      const top = Math.min(
        names,
        project(from, SLAB.height, -SLAB.depth / 2).y,
        project(from, SLAB.height, SLAB.depth / 2).y,
        project(data.restEnd, SLAB.height, -SLAB.depth / 2).y,
      );
      return { top, bottom: Math.max(project(data.restEnd, 0, TABLE.far).y, project(from, 0, TABLE.far).y) };
    },

    resize(width, height, ratio) {
      size = { width, height };
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },

    draw(pose, state) {
      aim(pose);

      // Blocks
      let yearAmount = 0;
      let windowAmount = 0;
      let yearTop = 0;
      let windowTop = 0;
      const last = data.months.length - 1;
      for (const piece of pieces) {
        const grown = Math.max(0.0001, easeOut(state.grow * 1.6 - (piece.month / last) * 0.6));
        let x = piece.month + 0.5;
        // A block whose base has left for a tower comes down to the table.
        const base = piece.under ? piece.bottom * (1 - piece.under.going) : piece.bottom;
        let y = (base + piece.height / 2) * grown;
        let z = 0;
        let wide = 1;
        let tall = grown;

        const toYear = piece.year && state.stackYear > 0 ? flight(state.stackYear, piece.year.order, inYear.count) : 0;
        const toWindow = piece.window && state.stackWindow > 0 ? flight(state.stackWindow, piece.window.order, inWindow.count) : 0;
        const going = toWindow > 0 ? toWindow : toYear;
        piece.going = going;
        if (going > 0) {
          const place = toWindow > 0 ? piece.window! : piece.year!;
          const tower = toWindow > 0 ? WINDOW_AT : YEAR_AT;
          const height = (piece.amount / 1e6) * PER_MILLION_STACKED;
          const lift = Math.sin(Math.PI * going) * (0.9 + 0.04 * Math.abs(tower - x));
          y = lerp(y, place.bottom + height / 2, going) + lift;
          x = lerp(x, tower, going);
          // in front of the posts, not through them
          z = Math.sin(Math.PI * going) * 1.1;
          wide = lerp(1, WIDER, going);
          tall = lerp(grown, 1 / (WIDER * WIDER), going);
          if (toWindow > 0) {
            windowAmount += piece.amount * going;
            if (going > 0.98) windowTop = Math.max(windowTop, place.bottom + height);
          } else {
            yearAmount += piece.amount * going;
            if (going > 0.98) yearTop = Math.max(yearTop, place.bottom + height);
          }
        }
        piece.mesh.position.set(x, y, z);
        piece.mesh.scale.set(wide, tall, wide);
      }

      // Posts
      for (const one of [yearPost, windowPost]) {
        const up = easeOut(state.posts);
        one.group.visible = state.posts > 0.001;
        one.pole.scale.y = Math.max(0.001, up);
        one.pole.position.y = (one.height * up) / 2;
        one.ceiling.position.y = one.height * up + 0.035;
      }

      // Glass case
      const there = easeOut(state.slab);
      slab.visible = state.slab > 0.001;
      slab.position.x = state.windowEnd - SLAB.months / 2;
      slab.scale.y = Math.max(0.001, there);
      glass.opacity = 0.08 * there;
      floorTint.opacity = 0.1 * there;
      rim.opacity = there;

      renderer.render(scene, camera);

      const front = TOWER / 2 + 0.25;
      return {
        yearCap: project(YEAR_AT - front, yearPost.height + 0.07, -front, state.posts > 0.9),
        windowCap: project(WINDOW_AT - front, windowPost.height + 0.07, -front, state.posts > 0.9),
        yearSum: { ...project(YEAR_AT, yearTop, TOWER / 2, yearAmount > 1), amount: yearAmount },
        windowSum: { ...project(WINDOW_AT, windowTop, TOWER / 2, windowAmount > 1), amount: windowAmount },
        slab: project(state.windowEnd - SLAB.months, SLAB.height * there, SLAB.depth / 2, state.slab > 0.9),
      };
    },

    letter,

    dispose() {
      scene.traverse((thing) => {
        if (thing instanceof Mesh) {
          thing.geometry.dispose();
          for (const material of Array.isArray(thing.material) ? thing.material : [thing.material]) material.dispose();
        }
      });
      texture.dispose();
      renderer.dispose();
    },
  };
}
