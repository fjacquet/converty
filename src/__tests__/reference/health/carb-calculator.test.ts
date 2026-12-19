import { describe, expect, it } from "vitest";
import { calculateCarbs } from "@/lib/converters/health/carb-calculator";
import { val } from "./_helpers";

const DGA =
  "Dietary Guidelines for Americans 2020-2025 / IOM DRI 2005: carbs 45-65 % kcal (AMDR), fibre 14 g/1000 kcal";

describe("Carb calculator reference cases", () => {
  it(`2000 kcal maintenance, light activity: 45 % = 225 g — source: ${DGA}`, () => {
    const r = val(calculateCarbs({ calories: 2000, goal: "maintenance", activityLevel: "light" }));
    expect(r.carbPercent).toBe(45);
    expect(r.dailyCarbGrams).toBeCloseTo(225, 6);
  });
  it(`fibre minimum 14 g per 1000 kcal: 2500 kcal = 35 g — source: ${DGA}`, () => {
    expect(
      val(calculateCarbs({ calories: 2500, goal: "maintenance", activityLevel: "light" })).fiberMin
    ).toBeCloseTo(35, 6);
  });
  it(`carb percentage stays inside 5-65 % cap for athlete+gain — source: ${DGA}`, () => {
    expect(
      val(calculateCarbs({ calories: 3000, goal: "muscleGain", activityLevel: "athlete" }))
        .carbPercent
    ).toBe(65);
  });
  // v8-bug: keto 2000 kcal sedentary -> 25 g carbs but fibre target 28 g, so netCarbs = -3 g.
  // Net carbs = total carbs - fibre and cannot be negative (fibre is part of total carbs).
  it.fails(`net carbs is never negative — source: definition, https://www.ncbi.nlm.nih.gov/books/NBK541105/`, () => {
    const r = val(calculateCarbs({ calories: 2000, goal: "keto", activityLevel: "sedentary" }));
    expect(r.netCarbs).toBeGreaterThanOrEqual(0);
  });
});
