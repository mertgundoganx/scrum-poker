/**
 * The arithmetic of the velocity calculator (app/tools/VelocityCalculator.tsx):
 * what a team's past sprints say about the next ones. No rounding of inputs,
 * no smoothing: the page shows what the numbers say, and their spread.
 */

export const MAX_SPRINTS = 24;
const MAX_POINTS = 100_000;

/** The numbers in what someone typed ("21, 18 25; 30" or "21,5 18" with decimal commas between spaces). */
export function parseVelocities(text: string): number[] {
  // A comma between digits with no space is a decimal comma only when spaces separate the list.
  const spaced = /\d\s+\d/.test(text) && !/,\s/.test(text);
  const parts = (spaced ? text.replace(/(\d),(\d)/g, '$1.$2') : text).split(/[\s,;]+/);
  return parts
    .map(p => Number(p))
    .filter((n, i) => parts[i] !== '' && Number.isFinite(n) && n >= 0 && n <= MAX_POINTS)
    .slice(-MAX_SPRINTS);
}

export interface VelocityStats {
  sprints: number;
  average: number;
  min: number;
  max: number;
}

/** Null without a sprint to go by. */
export function velocityStats(velocities: number[]): VelocityStats | null {
  if (velocities.length === 0) return null;
  return {
    sprints: velocities.length,
    average: velocities.reduce((a, b) => a + b, 0) / velocities.length,
    min: Math.min(...velocities),
    max: Math.max(...velocities),
  };
}

/** Whole sprints to finish `backlog` points at `pace` a sprint; null when the pace is zero (never). */
export function sprintsNeeded(backlog: number, pace: number): number | null {
  if (!(backlog > 0)) return 0;
  if (!(pace > 0)) return null;
  // 2.1 / 0.3 is 7.000000000000001 in floating point: rounded first, so that it is 7 sprints, not 8.
  return Math.ceil(Number((backlog / pace).toFixed(6)));
}

export interface Forecast {
  /** At the average pace. */
  likely: number | null;
  /** At the best sprint's pace. */
  best: number | null;
  /** At the slowest sprint's pace. */
  worst: number | null;
}

export function forecast(stats: VelocityStats, backlog: number): Forecast {
  return {
    likely: sprintsNeeded(backlog, stats.average),
    best: sprintsNeeded(backlog, stats.max),
    worst: sprintsNeeded(backlog, stats.min),
  };
}
