import { math } from "@/lib/math";

export const UNIT_FAMILIES = {
  volume: ["ml", "cl", "dl", "l"],
  mass: ["mg", "g", "kg", "t"],
  length: ["mm", "cm", "m", "km"],
  data: ["B", "kB", "MB", "GB", "TB"],
  dataIec: ["B", "KiB", "MiB", "GiB", "TiB"],
} as const;

// Distance of |v| from the comfortable range [1, 1000), in decades.
function distance(value: number): number {
  const exp = Math.log10(Math.abs(value));
  return exp < 0 ? -exp : Math.max(0, exp - 3);
}

export function toReadableUnit(
  value: number,
  unit: string,
  family: readonly string[]
): { value: number; unit: string } | null {
  const abs = Math.abs(value);
  if (!Number.isFinite(value) || abs === 0 || (abs >= 0.01 && abs < 10000)) return null;
  if (math.unit(1, unit).units.some((u) => u.unit.offset !== 0)) return null;

  let best: { value: number; unit: string } | null = null;
  let bestDistance = distance(value);
  for (const candidate of family) {
    const converted = math.unit(value, unit).toNumber(candidate);
    const d = distance(converted);
    if (d < bestDistance) {
      best = { value: converted, unit: candidate };
      bestDistance = d;
    }
  }
  return best;
}
