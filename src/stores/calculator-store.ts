"use client";

import { decompressFromEncodedURIComponent } from "lz-string";
import { useEffect } from "react";
import { toast } from "sonner";
import type { ZodType } from "zod";
import { create, type StateCreator } from "zustand";
import { createUrlSyncMiddleware, withoutUrlSync } from "@/lib/middleware/url-sync";
import { todayLocalISO } from "@/lib/utils/format";
import { getUrlParams, parseNumberParam, parseStringParam } from "@/lib/utils/url-params";
import type { CalculationResult } from "@/types";

/**
 * Calculator store state interface
 * @template T - Input values type
 * @template R - Result type
 */
export interface CalculatorState<T extends object, R> {
  /** Current input values */
  values: T;
  /** Calculated result (null if invalid inputs or calculation failed) */
  result: R | null;
  /** Error message from CalculationResult when ok: false; undefined on success */
  calculationError: string | undefined;
  /** Validation errors by field */
  errors: Partial<Record<keyof T, string>>;
  /** Set a single value */
  setValue: <K extends keyof T>(key: K, value: T[K]) => void;
  /** Set all values at once */
  setValues: (values: T) => void;
  /** Reset to the computed initial state */
  reset: () => void;
  /** Load values from the URL (?z= or legacy params); call after hydration, see useUrlHydration */
  hydrateFromUrl: () => void;
}

/**
 * Options for creating a calculator store
 * @template T - Input values type
 * @template R - Result type
 */
export interface CreateCalculatorStoreOptions<T extends object, R> {
  /** Unique name for URL sync */
  name: string;
  /** Initial values for the calculator */
  initialValues: T;
  /** Calculation function — returns CalculationResult<R> instead of R | null */
  calculate: (values: T) => CalculationResult<R>;
  /** Optional canonicaliser (e.g. unknown option -> default), applied before validation, on set and on URL values */
  normalise?: (values: T) => T;
  /** Optional validation function */
  validate?: (values: T) => Partial<Record<keyof T, string>>;
  /** Optional Zod schema for automatic validation. When provided, derives validate internally. */
  schema?: ZodType<T>;
  /** Whether to sync state to URL (default: true) */
  syncUrl?: boolean;
  /** Debounce time for URL updates in ms (default: 150) */
  debounceMs?: number;
  /**
   * Optional callback invoked when calculate() returns null after a user action.
   * Return a string message to show as a toast.error notification.
   * NOT called on the initial compute nor on URL hydration — only from setValue/setValues.
   */
  onCalculationError?: (values: T) => string;
}

/**
 * Factory function for creating calculator stores with Zustand
 *
 * @example
 * ```typescript
 * const useAgeStore = createCalculatorStore({
 *   name: "age-calculator",
 *   initialValues: { birthDate: "" },
 *   calculate: calculateAge,
 * });
 *
 * function AgeCalculator() {
 *   const { values, setValue, result } = useAgeStore();
 *   // ...
 * }
 * ```
 */
export function createCalculatorStore<T extends object, R>({
  initialValues,
  normalise,
  calculate,
  validate,
  schema,
  syncUrl = true,
  debounceMs = 150,
  onCalculationError,
}: CreateCalculatorStoreOptions<T, R>) {
  // Derive validate from schema if schema is provided; prefer explicit validate if both given
  const effectiveValidate: ((values: T) => Partial<Record<keyof T, string>>) | undefined = schema
    ? (values: T): Partial<Record<keyof T, string>> => {
        const parseResult = schema.safeParse(values);
        if (parseResult.success) return {};
        const fieldErrors: Partial<Record<keyof T, string>> = {};
        for (const issue of parseResult.error.issues) {
          const key = issue.path[0] as keyof T;
          if (key !== undefined && !fieldErrors[key]) {
            fieldErrors[key] = issue.message;
          }
        }
        return fieldErrors;
      }
    : validate;

  const norm = normalise ?? ((v: T) => v);

  const compute = (values: T, notify: boolean) => {
    const errors = effectiveValidate?.(values) ?? {};
    const calcResult = Object.keys(errors).length === 0 ? calculate(values) : null;
    // Toast only on user actions, never on the initial compute or URL hydration
    if (notify && !calcResult?.ok && onCalculationError) {
      toast.error(onCalculationError(values));
    }
    return {
      values,
      errors,
      result: calcResult?.ok ? calcResult.value : null,
      calculationError: calcResult && !calcResult.ok ? calcResult.error : undefined,
    };
  };

  // Computed once so the first render already has a result (server and client agree)
  // A pristine load shows no error: a !ok result stays null with no message (errors only after user action)
  const first = compute(norm(initialValues), false);
  const initialState =
    first.result === null ? { ...first, errors: {}, calculationError: undefined } : first;

  const readUrlValues = (): T | null => {
    if (typeof window === "undefined") return null;
    const urlParams = getUrlParams();
    const compressedParam = urlParams.get("z");
    const merged = { ...initialValues } as Record<string, unknown>;

    if (compressedParam) {
      try {
        const json = decompressFromEncodedURIComponent(compressedParam);
        if (json === null) return null; // corrupted input
        const parsed = JSON.parse(json) as Record<string, unknown>;
        for (const key of Object.keys(initialValues)) {
          if (Object.hasOwn(parsed, key) && parsed[key] !== undefined) merged[key] = parsed[key];
        }
        return merged as T;
      } catch {
        return null;
      }
    }
    if (urlParams.size === 0) return null;
    // Legacy path: plain ?key=value params
    for (const [key, value] of urlParams.entries()) {
      if (!Object.hasOwn(merged, key)) continue;
      const original = merged[key];
      if (typeof original === "number") merged[key] = parseNumberParam(value, original);
      else if (typeof original === "string") merged[key] = parseStringParam(value, original);
      else merged[key] = value;
    }
    return merged as T;
  };

  const storeCreator: StateCreator<CalculatorState<T, R>> = (set, get) => ({
    ...initialState,

    setValue: <K extends keyof T>(key: K, value: T[K]) => {
      set(compute(norm({ ...get().values, [key]: value }), true));
    },

    setValues: (values: T) => {
      set(compute(norm(values), true));
    },

    reset: () => {
      set(initialState);
    },

    hydrateFromUrl: () => {
      if (!syncUrl) return;
      const urlValues = readUrlValues();
      if (urlValues) set(compute(norm(urlValues), false));
    },
  });

  // Apply URL sync middleware conditionally
  if (syncUrl) {
    return create<CalculatorState<T, R>>()(
      createUrlSyncMiddleware<CalculatorState<T, R>>({
        enabled: true,
        debounceMs,
        selectState: (state) => state.values, // Only sync the 'values' object, not result/errors
      })(storeCreator)
    );
  }

  return create<CalculatorState<T, R>>()(storeCreator);
}

/**
 * Load the URL values once, after hydration, so server and first client render agree.
 * Call next to the store hook: `useUrlHydration(useMyStore);`
 */
export function useUrlHydration(store: { getState: () => { hydrateFromUrl: () => void } }) {
  useEffect(() => store.getState().hydrateFromUrl(), [store]);
}

/**
 * Helper type for extracting store type from createCalculatorStore
 */
export type CalculatorStore<T extends object, R> = ReturnType<typeof createCalculatorStore<T, R>>;

/**
 * Default a date field to the visitor's today after mount (a build-time date would be frozen in the
 * static HTML). A ?z= value wins, and the default does not write the URL. Call after useUrlHydration.
 */
export function useTodayDefault<T extends object>(
  store: { getState: () => CalculatorState<T, unknown> },
  key: keyof T & string
) {
  useEffect(() => {
    const state = store.getState();
    if (!(state.values as Record<string, unknown>)[key]) {
      withoutUrlSync(() => state.setValue(key as keyof T, todayLocalISO() as T[keyof T]));
    }
  }, [store, key]);
}
