import { describe, expect, it } from "vitest";
import { calculateNutrition } from "@/lib/converters/cooking/nutrition-calculator";
import { val } from "../_helpers";

const calc = (foods: Array<[string, number]>) =>
  val(
    calculateNutrition({
      selectedFoods: foods.map(([foodId, servings], i) => ({ id: String(i), foodId, servings })),
    })
  );
const near = (a: number, e: number, tol = 0.06) => Math.abs(a - e) <= Math.max(tol * e, 0.15);
const USDA = "USDA FoodData Central SR Legacy per 100 g";

describe("nutrition-calculator reference cases", () => {
  it(`banana raw 100 g: 89 kcal, 1.09 g protein, 0.33 g fat, 22.8 g carbs — source: ${USDA} (FDC 173944)`, () => {
    const n = calc([["banana-raw", 1]]).totalNutrition;
    expect(near(n.calories, 89)).toBe(true);
    expect(near(n.protein, 1.09)).toBe(true);
    expect(near(n.totalFat, 0.33)).toBe(true);
    expect(near(n.totalCarbohydrate, 22.84)).toBe(true);
  });

  it(`chicken breast raw 150 g: 180 kcal, 33.8 g protein — source: ${USDA} (FDC 171077: 120 kcal, 22.5 g protein)`, () => {
    const n = calc([["chicken-breast-raw", 1.5]]).totalNutrition;
    expect(near(n.calories, 180)).toBe(true);
    expect(near(n.protein, 33.75)).toBe(true);
  });

  it(`olive oil 100 g = 884 kcal, 100 g fat; Atwater split 100 % fat — source: ${USDA}; Atwater 4/4/9 kcal/g`, () => {
    const r = calc([["olive-oil", 1]]);
    expect(near(r.totalNutrition.calories, 884, 0.01)).toBe(true);
    expect(r.calorieBreakdown.fromFat).toBeCloseTo(900, 6);
    expect(r.calorieBreakdown.fatPercent).toBeCloseTo(100, 6);
  });

  it(`meal 200 g cooked white rice + 150 g chicken breast = 440 kcal; Atwater percentages sum to 100 — source: ${USDA}`, () => {
    const r = calc([
      ["rice-white-cooked", 2],
      ["chicken-breast-raw", 1.5],
    ]);
    expect(near(r.totalNutrition.calories, 440)).toBe(true);
    const b = r.calorieBreakdown;
    expect(b.proteinPercent + b.carbsPercent + b.fatPercent).toBeCloseTo(100, 6);
  });

  it(`whole egg raw 100 g: 143 kcal, 12.6 g protein, 9.5 g fat, cholesterol 372 mg — source: ${USDA} (FDC 171287)`, () => {
    const n = calc([["egg-whole-raw", 1]]).totalNutrition;
    expect(near(n.calories, 143)).toBe(true);
    expect(near(n.protein, 12.56)).toBe(true);
    expect(near(n.totalFat, 9.51)).toBe(true);
    expect(near(n.cholesterol, 372)).toBe(true);
  });
});
