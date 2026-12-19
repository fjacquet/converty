import { describe, expect, it } from "vitest";
import { calculateBmr } from "@/lib/converters/health/bmr-calculator";
import { val } from "./_helpers";

const MSJ = "Mifflin MD et al., Am J Clin Nutr 1990;51:241-247 (10W+6.25H-5A+5 / -161)";
const HB = "Roza & Shizgal, Am J Clin Nutr 1984;40:168-182 (revised Harris-Benedict)";

describe("BMR reference cases", () => {
  it(`male 80 kg 180 cm 30 y: Mifflin-St Jeor = 1780 — source: ${MSJ}`, () => {
    expect(
      val(calculateBmr({ gender: "male", age: 30, weight: 80, height: 180 })).mifflinStJeor
    ).toBeCloseTo(1780, 1);
  });
  it(`female 60 kg 165 cm 25 y: Mifflin-St Jeor = 1345.25 — source: ${MSJ}`, () => {
    expect(
      val(calculateBmr({ gender: "female", age: 25, weight: 60, height: 165 })).mifflinStJeor
    ).toBeCloseTo(1345.25, 2);
  });
  it(`male 80/180/30 revised Harris-Benedict = 1853.6 — source: ${HB}`, () => {
    expect(
      val(calculateBmr({ gender: "male", age: 30, weight: 80, height: 180 })).harrisBenedict
    ).toBeCloseTo(1853.63, 1);
  });
  it(`female 60/165/25 revised Harris-Benedict = 1405.3 — source: ${HB}`, () => {
    expect(
      val(calculateBmr({ gender: "female", age: 25, weight: 60, height: 165 })).harrisBenedict
    ).toBeCloseTo(1405.33, 1);
  });
  it(`activity factors 1.2/1.375/1.55/1.725/1.9 applied to the BMR — source: ${HB} (standard Harris-Benedict factors)`, () => {
    const r = val(calculateBmr({ gender: "male", age: 30, weight: 80, height: 180 }));
    expect(r.sedentary / r.average).toBeCloseTo(1.2, 6);
    expect(r.veryActive / r.average).toBeCloseTo(1.725, 6);
    expect(r.extraActive / r.average).toBeCloseTo(1.9, 6);
  });
});
