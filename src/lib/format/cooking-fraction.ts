const FRACTION_UNITS = new Set(["cup", "tbsp", "tsp"]);

// [numerator, denominator]; 0/1 and 1/1 close the interval so rounding can carry to the next whole.
const FRACTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 8],
  [1, 4],
  [1, 3],
  [3, 8],
  [1, 2],
  [5, 8],
  [2, 3],
  [3, 4],
  [7, 8],
  [1, 1],
];

const MIN_FRACTION = 1 / 16;

/** "2 1/2" for cup/tbsp/tsp only; null for any other unit or an amount below 1/16. */
export function toCookingFraction(value: number, unit: string): string | null {
  if (!FRACTION_UNITS.has(unit) || !Number.isFinite(value)) return null;
  const abs = Math.abs(value);
  if (abs > 0 && abs < MIN_FRACTION) return null;

  const whole = Math.floor(abs);
  const rest = abs - whole;
  const [n, d] = FRACTIONS.reduce((best, f) =>
    Math.abs(f[0] / f[1] - rest) < Math.abs(best[0] / best[1] - rest) ? f : best
  );
  const total = n === d ? whole + 1 : whole;
  const part = n === 0 || n === d ? "" : `${n}/${d}`;
  const text = [total > 0 || !part ? String(total) : "", part].filter(Boolean).join(" ");
  return value < 0 ? `-${text}` : text;
}
