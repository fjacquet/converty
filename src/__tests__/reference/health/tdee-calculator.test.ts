import { describe, expect, it } from "vitest";
import { calculateTdee } from "@/lib/converters/health/tdee-calculator";
import { val } from "./_helpers";

const MSJ =
  "Mifflin 1990 Am J Clin Nutr 51:241 x standard activity factors (1.2/1.375/1.55/1.725/1.9)";

describe("TDEE reference cases", () => {
  it(`male 80/180/30 moderate: BMR 1780, TDEE 2759 — source: ${MSJ}`, () => {
    const r = val(
      calculateTdee({
        gender: "male",
        age: 30,
        weight: 80,
        height: 180,
        activityLevel: "moderate",
        goal: "maintain",
      })
    );
    expect(r.bmr).toBeCloseTo(1780, 1);
    expect(r.tdee).toBeCloseTo(2759, 1);
    expect(r.targetCalories).toBeCloseTo(2759, 1);
  });
  it(`lose goal = TDEE - 500 kcal (~0.45 kg/wk) — source: NIDDK https://www.niddk.nih.gov/health-information/weight-management/adult-overweight-obesity/health-risks`, () => {
    const r = val(
      calculateTdee({
        gender: "male",
        age: 30,
        weight: 80,
        height: 180,
        activityLevel: "moderate",
        goal: "lose",
      })
    );
    expect(r.targetCalories).toBeCloseTo(2259, 1);
  });
  it(`macros: 2 g/kg protein x4 kcal, 25% fat x9 kcal, rest carbs — Atwater 4/4/9`, () => {
    const r = val(
      calculateTdee({
        gender: "male",
        age: 30,
        weight: 80,
        height: 180,
        activityLevel: "moderate",
        goal: "maintain",
      })
    );
    expect(r.proteinGrams).toBe(160);
    expect(r.fatGrams).toBeCloseTo((2759 * 0.25) / 9, 0);
    expect(r.carbsGrams).toBeCloseTo((2759 - 640 - 689.75) / 4, 0);
  });
  // v8-bug: small sedentary woman (50 kg, 150 cm, 40 y) on "lose" gets 791.8 kcal/day. No floor applied;
  // calorie-calculator uses 1200 kcal for women. NHLBI/NIDDK: <1200 kcal (women) only under medical supervision.
  it.fails(`weight-loss target never below 1200 kcal for women — source: https://www.nhlbi.nih.gov/health/educational/lose_wt/eat/calories.htm`, () => {
    const r = val(
      calculateTdee({
        gender: "female",
        age: 40,
        weight: 50,
        height: 150,
        activityLevel: "sedentary",
        goal: "lose",
      })
    );
    expect(r.targetCalories).toBeGreaterThanOrEqual(1200);
  });
});
