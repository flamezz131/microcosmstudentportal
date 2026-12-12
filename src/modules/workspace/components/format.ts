/** Figures that have nothing to measure yet show a dash, not a zero. */
export const pct = (v: number | null) => (v === null ? "\u2013" : `${v}%`);
export const score = (v: number | null) => (v === null ? "\u2013" : `${v.toFixed(1)} / 5`);
export const textLink = "font-semibold text-ocean hover:underline";
