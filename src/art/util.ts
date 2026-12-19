/** Seeded RNG for art (independent from game RNG so art never changes game outcomes). */
export function artRng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: <T,>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)],
  };
}

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export const mirrorX = (path: string, cx = 100) =>
  // mirror every x coordinate in an absolute path around cx (commands: M L Q C Z only)
  path.replace(/([MLQCT])([^MLQCTZ]*)/g, (_, cmd: string, nums: string) => {
    const vals = nums.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const out = vals.map((v, i) => (i % 2 === 0 ? 2 * cx - v : v));
    return cmd + out.join(' ') + ' ';
  });
