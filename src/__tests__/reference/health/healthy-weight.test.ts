import { describe, expect, it } from "vitest";
import { calculateHealthyWeight } from "@/lib/converters/health/healthy-weight-calculator";
import { val } from "./_helpers";

const WHO =
  "WHO BMI classification https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index";

describe("Healthy weight reference cases", () => {
  it(`175 cm: normal range 56.7-76.3 kg (BMI 18.5-24.9) — source: ${WHO}`, () => {
    const r = val(calculateHealthyWeight({ height: 175, age: 30, gender: "male" }));
    expect(r.bmiBasedRange.min).toBeCloseTo(56.66, 1);
    expect(r.bmiBasedRange.max).toBeCloseTo(76.26, 1);
  });
  it(`BMI threshold weights at 175 cm: 56.7 / 76.6 / 91.9 / 107.2 kg — source: ${WHO}`, () => {
    const r = val(calculateHealthyWeight({ height: 175, age: 30, gender: "male" }));
    expect(r.currentBmiThresholds.underweight).toBeCloseTo(56.66, 1);
    expect(r.currentBmiThresholds.normal).toBeCloseTo(76.56, 1);
    expect(r.currentBmiThresholds.overweight).toBeCloseTo(91.88, 1);
    expect(r.currentBmiThresholds.obese).toBeCloseTo(107.19, 1);
  });
  it(`Devine ideal weight male 175 cm medium frame = 70.5 kg — source: Devine 1974`, () => {
    const r = val(
      calculateHealthyWeight({ height: 175, age: 30, gender: "male", frameSize: "medium" })
    );
    expect(r.idealWeight).toBeCloseTo(70.47, 1);
  });
  // v8-bug: weight categories leave gaps (normal ends at 24.9*h^2, overweight starts at 25*h^2),
  // so a 76.5 kg / 175 cm person (BMI 24.98) belongs to no listed band. WHO bands are contiguous.
  it.fails(`weight bands are contiguous (normal max == overweight min) — source: ${WHO}`, () => {
    const r = val(calculateHealthyWeight({ height: 175, age: 30, gender: "male" }));
    const n = r.weightCategories.find((c) => c.categoryKey === "normal");
    const o = r.weightCategories.find((c) => c.categoryKey === "overweight");
    expect(n?.maxWeight).toBeCloseTo(o?.minWeight ?? -1, 6);
  });
});
