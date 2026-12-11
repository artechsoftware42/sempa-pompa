export const WATER_START = 1.1;
export const WATER_TRAVEL = 1.22;
export const WATER_MARGIN = .12;
export const WATER_HEIGHT = 1.3;
const MAX_RISE_PER_SECOND = 42;

export type WaterMotion = { from: number; to: number; startedAt: number; duration: number };

export function waterValueAt(motion: WaterMotion, now: number) {
  if (!motion.duration) return motion.to;
  const t = Math.max(0, Math.min(1, (now - motion.startedAt) / motion.duration));
  return motion.from + (motion.to - motion.from) * Math.sin(t * Math.PI / 2);
}

/** Retarget from the visible position, with a bounded rise speed after any stall. */
export function advanceWater(motion: WaterMotion, target: number, now: number, reduced = false): WaterMotion {
  const next = Math.max(motion.to, Math.min(100, target));
  if (next <= motion.to) return motion;
  const from = waterValueAt(motion, now);
  if (next < 100 && now - motion.startedAt < 120 && motion.duration > 0) return motion;
  if (next < 100 && next - motion.to < 3 && from < motion.to - .1) return motion;
  return {
    from, to: next, startedAt: now,
    duration: reduced ? 160 : Math.max(260, (next - from) * Math.PI / 2 / MAX_RISE_PER_SECOND * 1000),
  };
}

export function waterOffset(value: number) {
  return (WATER_START - value / 100 * WATER_TRAVEL - WATER_MARGIN) * 100;
}

/** Two identical periods allow a compositor-only, seamless horizontal wave loop. */
export function loopingWaterClip(amplitude: number) {
  const points: string[] = [];
  for (let index = 0; index <= 128; index++) {
    const x = index / 64;
    const phase = x * Math.PI * 2;
    const wave = Math.sin(phase) * .62 + Math.sin(phase * 2 + .9) * .28 + Math.cos(phase * 3 - .6) * .09;
    points.push(`${(x * 50).toFixed(4)}% ${((WATER_MARGIN + amplitude * wave) / WATER_HEIGHT * 100).toFixed(4)}%`);
  }
  return `polygon(${points.join(',')},100% 100%,0% 100%)`;
}
