import { describe, expect, it } from "vitest";
import { calculateCalories } from "@/lib/converters/health/calorie-calculator";
import { val } from "./_helpers";

describe("Calorie calculator reference cases", () => {
  const base = {
    gender: "male" as const,
    age: 30,
    weight: 80,
    height: 180,
    activityLevel: "moderate" as const,
  };
  it("male 80/180/30 moderate, -5 kg in 10 weeks: maintenance 2759, target 2209 kcal — source: Mifflin 1990 x 1.55; 7700 kcal/kg (Wishnofsky 1958)", () => {
    const r = val(calculateCalories({ ...base, targetWeight: 75, weeksToGoal: 10 }));
    expect(r.bmr).toBeCloseTo(1780, 1);
    expect(r.maintenanceCalories).toBeCloseTo(2759, 1);
    expect(r.targetCalories).toBeCloseTo(2209, 1);
    expect(r.weeklyWeightChange).toBeCloseTo(-0.5, 6);
    expect(r.isSafe).toBe(true);
  });
  it("female below 1200 kcal flagged unsafe — source: NHLBI https://www.nhlbi.nih.gov/health/educational/lose_wt/eat/calories.htm", () => {
    const r = val(
      calculateCalories({
        gender: "female",
        age: 40,
        weight: 70,
        height: 160,
        activityLevel: "sedentary",
        targetWeight: 55,
        weeksToGoal: 10,
      })
    );
    expect(r.targetCalories).toBeLessThan(1200);
    expect(r.isSafe).toBe(false);
  });
  it("loss faster than 1 kg/week flagged unsafe — source: CDC https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html (1-2 lb/week)", () => {
    const r = val(calculateCalories({ ...base, targetWeight: 70, weeksToGoal: 5 }));
    expect(r.weeklyWeightChange).toBeCloseTo(-2, 6);
    expect(r.isSafe).toBe(false);
  });
});
