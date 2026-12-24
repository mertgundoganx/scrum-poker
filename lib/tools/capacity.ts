/**
 * The arithmetic of the capacity calculator (app/tools/CapacityCalculator.tsx):
 * how many person-days a team has for the sprint ahead, how many of them go to
 * sprint work, and what a past velocity suggests for that many.
 */

export const MAX_PEOPLE = 1000;
/** Working days in a sprint: three months of them is more than any sprint has. */
export const MAX_DAYS = 90;
export const DEFAULT_FOCUS = 70;
const MAX_POINTS = 100_000;

/** A number someone typed, zero or more, or null when it is not one (a decimal comma counts). */
export function parseAmount(text: string): number | null {
  const trimmed = text.trim();
  const n = Number(trimmed.replace(',', '.'));
  return trimmed !== '' && Number.isFinite(n) && n >= 0 ? n : null;
}

const clamp = (n: number, max: number) => Math.min(Math.max(n, 0), max);
/** Rid of floating-point dust: 3 × 0.1 is 0.30000000000000004. */
const tidy = (n: number) => Number(n.toFixed(6));

export interface CapacityInput {
  /** People on the team; someone at half time counts as 0.5. */
  people: number;
  /** Working days in the sprint. */
  days: number;
  /** Full days away, added up over the whole team. */
  daysOff: number;
  /** The share of a day that goes to sprint work, in percent. */
  focus: number;
}

export interface Capacity {
  /** People × days − days off, never below zero. */
  available: number;
  /** The available person-days times the focus factor. */
  focused: number;
  /** The focus factor that was used, within 0 to 100. */
  focus: number;
}

/** Null without a team or without a sprint. Values out of range are brought into it. */
export function capacity({ people, days, daysOff, focus }: CapacityInput): Capacity | null {
  if (![people, days, daysOff, focus].every(Number.isFinite)) return null;
  if (!(people > 0) || !(days > 0)) return null;
  const share = clamp(focus, 100);
  const available = tidy(Math.max(clamp(people, MAX_PEOPLE) * clamp(days, MAX_DAYS) - Math.max(daysOff, 0), 0));
  return { available, focused: tidy(available * share / 100), focus: share };
}

/**
 * The points to plan for: a past velocity, scaled from the person-days it was achieved
 * with to the person-days of this sprint. Null without a velocity or a usual capacity.
 */
export function suggestedPoints(velocity: number, usual: number, available: number): number | null {
  if (![velocity, usual, available].every(Number.isFinite)) return null;
  if (!(velocity > 0) || !(usual > 0) || available < 0) return null;
  return tidy(clamp(velocity, MAX_POINTS) * available / usual);
}
