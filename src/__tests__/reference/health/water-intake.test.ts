import { describe, expect, it } from "vitest";
import { calculateWaterIntake } from "@/lib/converters/health/water-intake-calculator";
import { val } from "./_helpers";

const EFSA =
  "EFSA DRV for water, EFSA Journal 2010;8(3):1459 (adequate total water: women 2.0 L, men 2.5 L; pregnancy +0.3 L; lactation +0.7 L)";

describe("Water intake reference cases", () => {
  const base = {
    weight: 70,
    activityLevel: "sedentary" as const,
    climate: "temperate" as const,
    pregnant: false,
    breastfeeding: false,
  };
  it(`70 kg sedentary temperate = 33 ml/kg = 2310 ml, 78.1 oz — source: 30-35 ml/kg rule of thumb (Mayo/EFSA ~2.0-2.5 L total water)`, () => {
    const r = val(calculateWaterIntake(base));
    expect(r.dailyIntakeMl).toBeCloseTo(2310, 6);
    expect(r.dailyIntakeOz).toBeCloseTo(78.1, 1);
    expect(r.dailyIntakeLiters).toBeCloseTo(2.31, 6);
  });
  it(`pregnancy adds 300 ml, breastfeeding 700 ml — source: ${EFSA}`, () => {
    const p = val(calculateWaterIntake({ ...base, pregnant: true }));
    const l = val(calculateWaterIntake({ ...base, breastfeeding: true }));
    expect(p.dailyIntakeMl - 2310).toBe(300);
    expect(l.dailyIntakeMl - 2310).toBe(700);
  });
  it(`schedule is cumulative and sums to the daily total — source: arithmetic`, () => {
    const r = val(calculateWaterIntake(base));
    expect(r.schedule[r.schedule.length - 1].cumulative).toBe(2310);
    expect(r.schedule.reduce((s, x) => s + x.amount, 0)).toBeCloseTo(2310, -1);
  });
});
