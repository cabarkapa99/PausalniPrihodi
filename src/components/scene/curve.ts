/** A smooth curve through the keys that never swings past one of them (Fritsch and Carlson). */
export function through(xs: number[], ys: number[]): (at: number) => number {
  const n = xs.length;
  const slope = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const tangent = xs.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (at) => {
    if (at <= xs[0]) return ys[0];
    if (at >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (at > xs[i + 1]) i++;
    const w = xs[i + 1] - xs[i];
    const t = (at - xs[i]) / w;
    const s = 1 - t;
    return (
      (1 + 2 * t) * s * s * ys[i] + t * s * s * w * tangent[i] + t * t * (3 - 2 * t) * ys[i + 1] - t * t * s * w * tangent[i + 1]
    );
  };
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 0 before `from`, 1 after `to`, eased in between. */
export function span(value: number, from: number, to: number): number {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Fast out of the gate, a long settle. */
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);
