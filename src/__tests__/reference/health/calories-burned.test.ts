import { describe, expect, it } from "vitest";
import { calculateCaloriesBurned } from "@/lib/converters/health/calories-burned";
import { val } from "./_helpers";

const COMP = "2011 Compendium of Physical Activities https://pacompendium.com/";

describe("Calories burned reference cases", () => {
  it(`70 kg running 6 mph (MET 9.8) 30 min = 343 kcal — source: ${COMP} (kcal = MET x kg x h)`, () => {
    const r = val(calculateCaloriesBurned({ weight: 70, activity: "running_6mph", duration: 30 }));
    expect(r.caloriesBurned).toBeCloseTo(343, 1);
  });
  it(`MET values: running 5/7/8 mph = 8.3/11.0/11.8, cycling 12-14 mph = 8.0, 16-19 mph = 12.0 — source: ${COMP}`, () => {
    const met = (a: string) =>
      val(calculateCaloriesBurned({ weight: 70, activity: a, duration: 60 })).met;
    expect(met("running_5mph")).toBe(8.3);
    expect(met("running_7mph")).toBe(11.0);
    expect(met("running_8mph")).toBe(11.8);
    expect(met("cycling_moderate")).toBe(8.0);
    expect(met("cycling_fast")).toBe(12.0);
  });
  it(`60 kg yoga (Hatha, MET 2.5) 60 min = 150 kcal — source: ${COMP}`, () => {
    expect(
      val(calculateCaloriesBurned({ weight: 60, activity: "yoga", duration: 60 })).caloriesBurned
    ).toBeCloseTo(150, 1);
  });
});
