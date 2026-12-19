import type { CalculationResult } from "@/types";

/** Unwraps a CalculationResult, failing the test if the call returned an error. */
export function val<T>(r: CalculationResult<T>): T {
  if (!r.ok) throw new Error(`calculation failed: ${r.error}`);
  return r.value;
}

/** Alias of {@link val}. */
export const unwrap = val;
