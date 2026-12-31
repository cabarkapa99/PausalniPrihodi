import { through } from "./curve";

/**
 * The camera's way over the model of the year. One number says where it is, so it can be stopped,
 * turned back and taken at any pace:
 *
 *   0 .. 1  by itself when the page opens: from above the whole table down to the resting view
 *   1 .. 2  with scrolling: to the calendar year and its post
 *   2 .. 3  to the 365 days and their post
 *   3 .. 4  away, as the page moves on
 */
export const RESTS = 1;
export const ENDS = 4;

/**
 * `x, y, z` is what the camera looks at, `dist` how far it stands, `yaw` and `pitch` (radians) from
 * where. `right` and `down` move the picture inside the window, in parts of its width and height,
 * to leave room for the words.
 */
export type Pose = { x: number; y: number; z: number; dist: number; yaw: number; pitch: number; right: number; down: number };
type Key = Pose & { at: number };

const deg = (value: number) => (value * Math.PI) / 180;

const wide: Key[] = [
  { at: 0, x: 17, y: 0.4, z: 0, dist: 46, yaw: deg(3), pitch: deg(50), right: 0.04, down: 0.14 },
  { at: 1, x: 20.4, y: 1.7, z: 0, dist: 29.5, yaw: deg(18), pitch: deg(19), right: 0, down: 0.19 },
  { at: 2, x: 23.2, y: 1.9, z: 0, dist: 21.5, yaw: deg(24), pitch: deg(17), right: 0.17, down: 0.1 },
  { at: 3, x: 22.4, y: 2.5, z: 0, dist: 30, yaw: deg(13), pitch: deg(17), right: 0.16, down: 0.1 },
  { at: 4, x: 20, y: 2.4, z: 0, dist: 38, yaw: deg(6), pitch: deg(34), right: 0.1, down: 0.02 },
];

/** A window held upright shows less of the row at a time and has its words above the model. */
const tall: Key[] = [
  { at: 0, x: 23, y: 0.6, z: 0, dist: 70, yaw: deg(6), pitch: deg(50), right: 0, down: 0.2 },
  { at: 1, x: 24.9, y: 2.2, z: 0, dist: 46, yaw: deg(24), pitch: deg(18), right: 0, down: 0.24 },
  { at: 2, x: 25.3, y: 2, z: 0, dist: 36, yaw: deg(28), pitch: deg(17), right: 0, down: 0.2 },
  { at: 3, x: 26.3, y: 2.7, z: 0, dist: 43, yaw: deg(22), pitch: deg(17), right: 0, down: 0.2 },
  { at: 4, x: 24, y: 2.4, z: 0, dist: 54, yaw: deg(10), pitch: deg(32), right: 0, down: 0.12 },
];

const wayOf = (keys: Key[]) => {
  const at = keys.map((key) => key.at);
  const curve = (value: (key: Key) => number) => through(at, keys.map(value));
  const parts = {
    x: curve((k) => k.x),
    y: curve((k) => k.y),
    z: curve((k) => k.z),
    // Distance is felt in proportions, not in differences.
    dist: curve((k) => Math.log(k.dist)),
    yaw: curve((k) => k.yaw),
    pitch: curve((k) => k.pitch),
    right: curve((k) => k.right),
    down: curve((k) => k.down),
  };
  return (p: number): Pose => ({
    x: parts.x(p),
    y: parts.y(p),
    z: parts.z(p),
    dist: Math.exp(parts.dist(p)),
    yaw: parts.yaw(p),
    pitch: parts.pitch(p),
    right: parts.right(p),
    down: parts.down(p),
  });
};

const ways = { wide: wayOf(wide), tall: wayOf(tall) };

export const poseAt = (at: number, upright: boolean): Pose => (upright ? ways.tall : ways.wide)(at);
