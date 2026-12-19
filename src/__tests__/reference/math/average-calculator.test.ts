import { describe, expect, it } from "vitest";
import { calculateAverage } from "@/lib/converters/math/average";
import { val } from "../_helpers";

describe("average-calculator reference", () => {
  it("[2,4,4,4,5,5,7,9] mean 5 median 4.5 mode 4 — source: https://en.wikipedia.org/wiki/Standard_deviation (worked example)", () => {
    const r = val(calculateAverage({ numbers: [2, 4, 4, 4, 5, 5, 7, 9] }));
    expect(r.mean).toBeCloseTo(5, 9);
    expect(r.median).toBeCloseTo(4.5, 9);
    expect(r.mode).toEqual([4]);
    expect(r.range).toBe(7);
  });
  it("geometric 4.6032 / harmonic 4.2018 means — source: python statistics.geometric_mean/harmonic_mean", () => {
    const r = val(calculateAverage({ numbers: [2, 4, 4, 4, 5, 5, 7, 9] }));
    expect(r.geometricMean).toBeCloseTo(4.6032, 4);
    expect(r.harmonicMean).toBeCloseTo(4.2018, 4);
  });
  it("weighted mean of [80,90] weights [1,3] = 87.5 — source: https://en.wikipedia.org/wiki/Weighted_arithmetic_mean", () => {
    expect(val(calculateAverage({ numbers: [80, 90], weights: [1, 3] })).weightedMean).toBeCloseTo(
      87.5,
      9
    );
  });
});
