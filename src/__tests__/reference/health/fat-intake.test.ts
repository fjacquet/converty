import { describe, expect, it } from "vitest";
import { calculateFatIntake } from "@/lib/converters/health/fat-intake-calculator";
import { val } from "./_helpers";

const DGA =
  "Dietary Guidelines for Americans 2020-2025 (fat 20-35 % kcal, saturated <10 % kcal) & IOM AMDR";

describe("Fat intake reference cases", () => {
  it(`2000 kcal maintenance 30 % = 66.7 g (9 kcal/g, Atwater) — source: ${DGA}`, () => {
    const r = val(calculateFatIntake({ calories: 2000, goal: "maintenance" }));
    expect(r.dailyFatGrams).toBeCloseTo(66.67, 1);
  });
  it(`saturated fat max at 30 % fat = 10 % of kcal = 22.2 g — source: ${DGA}`, () => {
    expect(
      val(calculateFatIntake({ calories: 2000, goal: "maintenance" })).saturatedFatMax
    ).toBeCloseTo(22.2, 0);
  });
  it(`non-keto goals stay within AMDR 20-35 % — source: ${DGA}`, () => {
    for (const g of ["weightLoss", "maintenance", "muscleGain", "lowFat"] as const) {
      const p = val(calculateFatIntake({ calories: 2000, goal: g })).fatPercent;
      expect(p).toBeGreaterThanOrEqual(20);
      expect(p).toBeLessThanOrEqual(35);
    }
  });
  // v8-bug: trans fat max is a constant 2 g. WHO: <1 % of energy -> 1.67 g at 1500 kcal; code gives 2 g.
  it.fails(`trans fat < 1 % of energy (1500 kcal -> 1.67 g) — source: WHO https://www.who.int/news-room/fact-sheets/detail/healthy-diet`, () => {
    expect(
      val(calculateFatIntake({ calories: 1500, goal: "maintenance" })).transFatMax
    ).toBeLessThanOrEqual(1.67);
  });
});
