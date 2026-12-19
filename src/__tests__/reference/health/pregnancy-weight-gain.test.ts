import { describe, expect, it } from "vitest";
import { calculatePregnancyWeightGain } from "@/lib/converters/health/pregnancy-weight-gain";
import { val } from "./_helpers";

const IOM =
  "IOM/NASEM 2009 'Weight Gain During Pregnancy' https://www.cdc.gov/pregnancy/weight-gain/ (singleton 28-40/25-35/15-25/11-20 lb; twins normal 37-54, overweight 31-50, obese 25-42 lb)";

describe("Pregnancy weight gain reference cases", () => {
  const run = (pre: number, h: number, twins = false, weeks = 20, cur = pre + 4) =>
    val(
      calculatePregnancyWeightGain({
        prePregnancyWeight: pre,
        currentWeight: cur,
        height: h,
        weeksPregnant: weeks,
        twins,
      })
    );
  it(`normal BMI (60 kg/165 cm = 22.0): 11.3-15.9 kg total (25-35 lb) — source: ${IOM}`, () => {
    const r = run(60, 165);
    expect(r.bmiCategory).toBe("normal");
    expect([r.recommendedGainMin, r.recommendedGainMax]).toEqual([11.3, 15.9]);
  });
  it(`underweight (50 kg/170 cm = 17.3): 12.7-18.1 kg; overweight (80 kg/170 = 27.7): 6.8-11.3; obese (95 kg/170 = 32.9): 5.0-9.1 — source: ${IOM}`, () => {
    expect([run(50, 170).recommendedGainMin, run(50, 170).recommendedGainMax]).toEqual([
      12.7, 18.1,
    ]);
    expect([run(80, 170).recommendedGainMin, run(80, 170).recommendedGainMax]).toEqual([6.8, 11.3]);
    expect([run(95, 170).recommendedGainMin, run(95, 170).recommendedGainMax]).toEqual([5.0, 9.1]);
  });
  it(`twins: normal 16.8-24.5, overweight 14.1-22.7, obese 11.3-19.1 kg — source: ${IOM}`, () => {
    expect([run(60, 165, true).recommendedGainMin, run(60, 165, true).recommendedGainMax]).toEqual([
      16.8, 24.5,
    ]);
    expect([run(80, 170, true).recommendedGainMin, run(80, 170, true).recommendedGainMax]).toEqual([
      14.1, 22.7,
    ]);
    expect([run(95, 170, true).recommendedGainMin, run(95, 170, true).recommendedGainMax]).toEqual([
      11.3, 19.1,
    ]);
  });
  it(`2nd/3rd trimester rates (kg/wk): under 0.44-0.58, normal 0.35-0.50, over 0.23-0.33, obese 0.17-0.27 — source: ${IOM}`, () => {
    expect(run(50, 170).weeklyGainRate).toEqual({ min: 0.44, max: 0.58 });
    expect(run(60, 165).weeklyGainRate).toEqual({ min: 0.35, max: 0.5 });
    expect(run(80, 170).weeklyGainRate).toEqual({ min: 0.23, max: 0.33 });
    expect(run(95, 170).weeklyGainRate).toEqual({ min: 0.17, max: 0.27 });
  });
  it(`week 20, normal BMI: expected 0.5-2 kg (1st trim) + 7 wk x 0.35-0.5 = ~2.95-5.5 kg — source: ${IOM}`, () => {
    const r = run(60, 165, false, 20, 64);
    expect(r.recommendedGainAtWeek.min).toBeCloseTo(2.95, 2);
    expect(r.recommendedGainAtWeek.max).toBeCloseTo(5.5, 2);
    expect(r.status).toBe("on-track");
  });
  it(`BMI 25.0 exactly counts as overweight — source: ${IOM}`, () => {
    expect(run(72.25, 170).bmiCategory).toBe("overweight");
  });
});
