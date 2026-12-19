import { describe, expect, it } from "vitest";
import { calculateArmyBodyFat } from "@/lib/converters/health/army-body-fat";
import { val } from "./_helpers";

const AR = "US Army AR 600-9 (2013) Table 3-1 & DoDI 1308.3 circumference formula";

describe("Army body fat reference cases", () => {
  it(`male 180 cm neck 40 waist 90 -> 18.46 % (inch formula) — source: ${AR}`, () => {
    const r = val(
      calculateArmyBodyFat({ gender: "male", age: 30, height: 180, neck: 40, waist: 90 })
    );
    expect(r.bodyFatPercent).toBeCloseTo(18.46, 1);
    expect(r.passesStandard).toBe(true);
  });
  it(`female 165 cm neck 33 waist 75 hip 98 -> 28.73 % — source: ${AR}`, () => {
    const r = val(
      calculateArmyBodyFat({ gender: "female", age: 30, height: 165, neck: 33, waist: 75, hip: 98 })
    );
    expect(r.bodyFatPercent).toBeCloseTo(28.73, 1);
    expect(r.maxAllowedPercent).toBe(34);
  });
  it(`max allowed body fat by age: M 20/22/24/26, F 30/32/34/36 (17-20, 21-27, 28-39, 40+) — source: ${AR}`, () => {
    const m = (age: number) =>
      val(calculateArmyBodyFat({ gender: "male", age, height: 180, neck: 40, waist: 90 }))
        .maxAllowedPercent;
    expect([m(20), m(21), m(27), m(28), m(39), m(40)]).toEqual([20, 22, 22, 24, 24, 26]);
    const f = (age: number) =>
      val(
        calculateArmyBodyFat({ gender: "female", age, height: 165, neck: 33, waist: 75, hip: 98 })
      ).maxAllowedPercent;
    expect([f(20), f(21), f(27), f(28), f(39), f(40)]).toEqual([30, 32, 32, 34, 34, 36]);
  });
  it(`exceeding the standard is not a "pass" — source: ${AR}`, () => {
    // 26 y male, 22 % max; body at ~28 % must not pass
    const r = val(
      calculateArmyBodyFat({ gender: "male", age: 26, height: 175, neck: 38, waist: 105 })
    );
    expect(r.bodyFatPercent).toBeGreaterThan(22);
    expect(r.passesStandard).toBe(false);
  });
});
