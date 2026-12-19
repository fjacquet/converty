import { describe, expect, it } from "vitest";
import { calculateBac } from "@/lib/converters/health/bac-calculator";
import { val } from "./_helpers";

const WID =
  "Widmark 1932: BAC% = A(g) / (r x W(g)) x 100, r = 0.68 men / 0.55 women; beta 0.015 %/h (NIAAA https://pubs.niaaa.nih.gov/publications/AA72/AA72.htm)";

describe("BAC reference cases", () => {
  it(`male 80 kg, 4 standard drinks (56 g): peak 0.103 %, after 2 h 0.073 % — source: ${WID}`, () => {
    const r = val(
      calculateBac({
        gender: "male",
        weight: 80,
        drinks: 4,
        drinkType: "beer",
        hoursSinceDrinking: 2,
      })
    );
    expect(r.peakBac).toBeCloseTo(0.1029, 3);
    expect(r.bac).toBeCloseTo(0.0729, 3);
    expect(r.alcoholGrams).toBe(56);
  });
  it(`female 60 kg, 2 drinks (28 g): 0.085 % — source: ${WID}`, () => {
    expect(
      val(
        calculateBac({
          gender: "female",
          weight: 60,
          drinks: 2,
          drinkType: "wine",
          hoursSinceDrinking: 0,
        })
      ).bac
    ).toBeCloseTo(0.0848, 3);
  });
  it(`time to sober = BAC / 0.015: 0.103 % -> 6.9 h — source: ${WID}`, () => {
    expect(
      val(
        calculateBac({
          gender: "male",
          weight: 80,
          drinks: 4,
          drinkType: "spirits",
          hoursSinceDrinking: 0,
        })
      ).timeToSober
    ).toBeCloseTo(6.86, 1);
  });
  it(`BAC cannot go below 0 — source: ${WID}`, () => {
    expect(
      val(
        calculateBac({
          gender: "male",
          weight: 80,
          drinks: 1,
          drinkType: "beer",
          hoursSinceDrinking: 10,
        })
      ).bac
    ).toBe(0);
  });
  // v8-bug: legalToDrive uses the US 0.08 % limit. Switzerland (site audience, fr/de) = 0.5 g/kg = 0.05 % (LCR art. 55 al. 6; OCCR/ASTRA).
  // 2.5 drinks, 80 kg man = 0.064 % -> must NOT be shown as "legal to drive" for Swiss users.
  it.fails(`0.064 % is over the Swiss 0.05 % limit, legalToDrive must be false — source: https://www.astra.admin.ch (Alcool au volant: 0.5 pour mille)`, () => {
    const r = val(
      calculateBac({
        gender: "male",
        weight: 80,
        drinks: 2.5,
        drinkType: "beer",
        hoursSinceDrinking: 0,
      })
    );
    expect(r.bac).toBeGreaterThan(0.05);
    expect(r.legalToDrive).toBe(false);
  });
});
