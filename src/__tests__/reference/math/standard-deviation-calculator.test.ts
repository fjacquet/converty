import { describe, expect, it } from "vitest";
import { calculateStandardDeviation } from "@/lib/converters/math/standard-deviation";
import { val } from "../_helpers";

const data = [2, 4, 4, 4, 5, 5, 7, 9];
describe("standard-deviation-calculator reference", () => {
  it("population σ = 2 for [2,4,4,4,5,5,7,9] — source: https://en.wikipedia.org/wiki/Standard_deviation#Basic_examples", () => {
    const r = val(calculateStandardDeviation({ numbers: data, isPopulation: true }));
    expect(r.mean).toBe(5);
    expect(r.variance).toBeCloseTo(4, 9);
    expect(r.standardDeviation).toBeCloseTo(2, 9);
  });
  it("sample s = 2.13809 — source: python statistics.stdev", () => {
    const r = val(calculateStandardDeviation({ numbers: data, isPopulation: false }));
    expect(r.standardDeviation).toBeCloseTo(2.13809, 5);
    expect(r.variance).toBeCloseTo(32 / 7, 9);
  });
  it("Wikipedia sample s of [600,470,170,430,300] = 164.7 pop σ=147.3 — source: https://en.wikipedia.org/wiki/Standard_deviation (dog heights)", () => {
    const d = [600, 470, 170, 430, 300];
    expect(
      val(calculateStandardDeviation({ numbers: d, isPopulation: true })).standardDeviation
    ).toBeCloseTo(147.32, 2);
    expect(
      val(calculateStandardDeviation({ numbers: d, isPopulation: false })).standardDeviation
    ).toBeCloseTo(164.71, 2);
  });
  it("coefficient of variation is returned as percent: sample CV of data = 42.76% — source: CV = s/mean×100, python", () => {
    expect(
      val(calculateStandardDeviation({ numbers: data, isPopulation: false })).coefficientOfVariation
    ).toBeCloseTo(42.76, 1);
  });
  it("z-score of 9 (population) = 2 — source: z=(x-μ)/σ", () => {
    const r = val(calculateStandardDeviation({ numbers: data, isPopulation: true }));
    expect(r.zScores.find((z) => z.value === 9)?.zScore).toBeCloseTo(2, 9);
  });
});
