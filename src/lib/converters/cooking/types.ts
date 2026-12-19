// src/lib/converters/cooking/types.ts

// Volume units - metric primary
export type VolumeUnit = "ml" | "l" | "cup" | "tbsp" | "tsp" | "fl-oz";

// Weight units - metric primary
export type WeightUnit = "g" | "kg" | "oz" | "lb";

// Combined cooking unit type
export type CookingUnit = VolumeUnit | WeightUnit;

// Ingredient type for scaling
export type IngredientType = "standard" | "salt" | "spice" | "leavening" | "liquid" | "extract";

// Ingredient with density info
export interface IngredientDensity {
  id: string;
  name: string;
  density: number; // g/ml
  category: "flour" | "sugar" | "liquid" | "dairy" | "fat" | "other";
}

/**
 * Unit display names for UI
 */
export const UNIT_LABELS: Record<CookingUnit, string> = {
  // Volume - metric
  ml: "ml",
  l: "L",
  // Volume - imperial
  cup: "cup",
  tbsp: "tbsp",
  tsp: "tsp",
  "fl-oz": "fl oz",
  // Weight - metric
  g: "g",
  kg: "kg",
  // Weight - imperial
  oz: "oz",
  lb: "lb",
};

/**
 * Check if unit is a volume unit
 */
export function isVolumeUnit(unit: CookingUnit): unit is VolumeUnit {
  return ["ml", "l", "cup", "tbsp", "tsp", "fl-oz"].includes(unit);
}

/**
 * Check if unit is a weight unit
 */
export function isWeightUnit(unit: CookingUnit): unit is WeightUnit {
  return ["g", "kg", "oz", "lb"].includes(unit);
}
