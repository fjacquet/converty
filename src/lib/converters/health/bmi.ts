import { math } from "@/lib/math";
import type { CalculationResult } from "@/types";

export type WeightUnit = "kg" | "lb";
export type HeightUnit = "cm" | "m" | "in" | "ft";

export interface BMIInput {
  weight: number;
  weightUnit: WeightUnit;
  height: number;
  heightUnit: HeightUnit;
}

export type BMICategory =
  "underweight" | "normal" | "overweight" | "obese-1" | "obese-2" | "obese-3";

export interface BMIResult {
  bmi: number;
  category: BMICategory;
  healthyWeightRange: { min: number; max: number };
  weightToHealthy: number | null;
}

const toKg = (weight: number, unit: WeightUnit) => math.unit(weight, unit).toNumber("kg");
const toMeters = (height: number, unit: HeightUnit) =>
  math.unit(height, unit === "in" ? "inch" : unit).toNumber("m");

/** WHO adult zones on the gauge scale; class II and III share the last zone. Labels live in messages. */
export const BMI_SCALE = { min: 15, max: 40 } as const;
export const BMI_ZONES = [
  { id: "underweight", from: 15, to: 18.5, tone: "warning" },
  { id: "normal", from: 18.5, to: 25, tone: "good" },
  { id: "overweight", from: 25, to: 30, tone: "warning" },
  { id: "obese-1", from: 30, to: 35, tone: "serious" },
  { id: "obese-23", from: 35, to: 40, tone: "critical" },
] as const;

function getBMICategory(bmi: number): BMICategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  if (bmi < 35) return "obese-1";
  if (bmi < 40) return "obese-2";
  return "obese-3";
}

export function calculateBMI(input: BMIInput): CalculationResult<BMIResult> {
  const { weight, weightUnit, height, heightUnit } = input;

  if (weight <= 0 || height <= 0) {
    return { ok: false, error: "Weight and height must be positive", code: "INVALID_INPUT" };
  }

  const weightKg = toKg(weight, weightUnit);
  const heightM = toMeters(height, heightUnit);

  if (heightM <= 0) {
    return { ok: false, error: "Height must be positive", code: "INVALID_INPUT" };
  }

  // Rounded to the 2 decimals the page displays: the category must match the shown number.
  const bmi = math.round(weightKg / (heightM * heightM), 2);

  // Healthy range: BMI 18.5 to 24.99 (WHO: normal is below 25; 25.00 displays as overweight).
  const healthyWeightRange = {
    min: math.round(18.5 * heightM * heightM, 2),
    max: math.round(24.99 * heightM * heightM, 2),
  };

  let weightToHealthy: number | null = null;
  if (bmi < 18.5) weightToHealthy = math.round(healthyWeightRange.min - weightKg, 2);
  else if (bmi >= 25) weightToHealthy = math.round(weightKg - healthyWeightRange.max, 2);

  return {
    ok: true,
    value: { bmi, category: getBMICategory(bmi), healthyWeightRange, weightToHealthy },
  };
}
