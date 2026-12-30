"use client";

import { type CookingUnitResult, convertCookingUnit } from "@/lib/converters/cooking/cooking-units";
import type { CookingUnit } from "@/lib/converters/cooking/types";
import { createCalculatorStore } from "@/stores/calculator-store";

export interface CookingUnitsValues {
  amount: number;
  fromUnit: CookingUnit;
  toUnit: CookingUnit;
  ingredientId: string;
}

const VALID_UNITS: CookingUnit[] = [
  "ml",
  "l",
  "cup",
  "tbsp",
  "tsp",
  "fl-oz",
  "g",
  "kg",
  "oz",
  "lb",
];

const initialValues: CookingUnitsValues = {
  amount: 1,
  fromUnit: "ml", // Metric first
  toUnit: "cup",
  ingredientId: "",
};

export const useCookingUnitsStore = createCalculatorStore<CookingUnitsValues, CookingUnitResult>({
  name: "cooking-units",
  initialValues,
  // A shared link can carry a unit the converter does not know; fall back to the defaults.
  normalise: (v) => ({
    ...v,
    fromUnit: VALID_UNITS.includes(v.fromUnit) ? v.fromUnit : initialValues.fromUnit,
    toUnit: VALID_UNITS.includes(v.toUnit) ? v.toUnit : initialValues.toUnit,
  }),
  calculate: (v) => convertCookingUnit({ ...v, ingredientId: v.ingredientId || undefined }),
});
