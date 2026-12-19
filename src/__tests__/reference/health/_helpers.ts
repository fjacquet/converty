import type { CalculationResult } from "@/types";

export function val<T>(r: CalculationResult<T>): T {
  if (!r.ok) throw new Error(r.error);
  return r.value;
}
