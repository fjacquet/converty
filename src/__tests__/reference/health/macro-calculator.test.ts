import { describe, expect, it } from "vitest";
import { calculateMacros } from "@/lib/converters/health/macro-calculator";
import { val } from "./_helpers";

const ATW =
  "Atwater factors 4/4/9 kcal/g (FAO Food Energy Methods of Analysis, https://www.fao.org/4/y5022e/y5022e04.htm)";

describe("Macro calculator reference cases", () => {
  it(`2000 kcal 30/40/30: 150 g protein, 200 g carbs, 66.7 g fat — source: ${ATW}`, () => {
    const r = val(calculateMacros({ calories: 2000, goal: "maintenance" }));
    expect(r.proteinGrams).toBeCloseTo(150, 6);
    expect(r.carbsGrams).toBeCloseTo(200, 6);
    expect(r.fatGrams).toBeCloseTo(66.67, 1);
  });
  it(`keto 2000 kcal 25/5/70: 125 / 25 / 155.6 g — source: ${ATW}`, () => {
    const r = val(calculateMacros({ calories: 2000, goal: "keto" }));
    expect(r.proteinGrams).toBeCloseTo(125, 6);
    expect(r.carbsGrams).toBeCloseTo(25, 6);
    expect(r.fatGrams).toBeCloseTo(155.56, 1);
  });
  it(`every preset sums to 100 % and its kcal back to the total — source: ${ATW}`, () => {
    for (const g of ["maintenance", "cutting", "bulking", "keto", "highProtein"] as const) {
      const r = val(calculateMacros({ calories: 2400, goal: g }));
      expect(r.proteinPercent + r.carbsPercent + r.fatPercent).toBe(100);
      expect(r.proteinGrams * 4 + r.carbsGrams * 4 + r.fatGrams * 9).toBeCloseTo(2400, 6);
    }
  });
});
