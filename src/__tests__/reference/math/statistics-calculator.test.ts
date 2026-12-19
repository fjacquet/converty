import { describe, expect, it } from "vitest";
import { calculateStatistics } from "@/lib/converters/math/statistics";
import { val } from "../_helpers";

describe("statistics-calculator reference", () => {
  it("basic stats of [2,4,4,4,5,5,7,9] — source: https://en.wikipedia.org/wiki/Standard_deviation#Basic_examples", () => {
    const r = val(calculateStatistics({ data: [2, 4, 4, 4, 5, 5, 7, 9], population: true }));
    expect(r.mean).toBe(5);
    expect(r.median).toBe(4.5);
    expect(r.mode).toEqual([4]);
    expect(r.standardDeviation).toBeCloseTo(2, 9);
    expect(r.range).toBe(7);
    expect(r.sum).toBe(40);
    expect(r.sumOfSquares).toBeCloseTo(32, 9);
  });
  it("quartiles of [6,7,15,36,39,40,41,42,43,47,49] = 25.5 / 40 / 42.5 (linear interpolation, Excel QUARTILE.INC / numpy default; textbook method gives 15/40/43) — source: https://en.wikipedia.org/wiki/Quartile#Computing_methods (Method 4 / R-7)", () => {
    const q = val(
      calculateStatistics({ data: [6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49] })
    ).quartiles;
    expect(q.q1).toBe(25.5);
    expect(q.q2).toBe(40);
    expect(q.q3).toBe(42.5);
    expect(q.iqr).toBe(17);
  });
  it("quartiles of [7,15,36,39,40,41] = 20.25 / 37.5 / 39.75 (R-7 interpolation) — source: numpy.percentile default, Excel QUARTILE.INC", () => {
    const q = val(calculateStatistics({ data: [7, 15, 36, 39, 40, 41] })).quartiles;
    expect(q.q1).toBe(20.25);
    expect(q.q2).toBe(37.5);
    expect(q.q3).toBe(39.75);
  });
  it("population skewness 0.65625 and excess kurtosis -0.21875 of [2,4,4,4,5,5,7,9] — source: moment definitions https://en.wikipedia.org/wiki/Skewness, https://en.wikipedia.org/wiki/Kurtosis; python", () => {
    const r = val(calculateStatistics({ data: [2, 4, 4, 4, 5, 5, 7, 9], population: true }));
    expect(r.skewness).toBeCloseTo(0.65625, 5);
    expect(r.kurtosis).toBeCloseTo(-0.21875, 5);
  });
  it("sample sd 2.13809 / standard error 0.75593 — source: python statistics.stdev / sqrt(n)", () => {
    const r = val(calculateStatistics({ data: [2, 4, 4, 4, 5, 5, 7, 9], population: false }));
    expect(r.standardDeviation).toBeCloseTo(2.13809, 5);
    expect(r.standardError).toBeCloseTo(2.13809 / Math.sqrt(8), 5);
  });
  it("geometric 4.6032 harmonic 4.2018 — source: python statistics", () => {
    const r = val(calculateStatistics({ data: [2, 4, 4, 4, 5, 5, 7, 9] }));
    expect(r.geometricMean).toBeCloseTo(4.6032, 4);
    expect(r.harmonicMean).toBeCloseTo(4.2018, 4);
  });
  it("multimodal [1,1,2,2,3] → modes [1,2] — source: https://en.wikipedia.org/wiki/Mode_(statistics)", () => {
    expect(val(calculateStatistics({ data: [1, 1, 2, 2, 3] })).mode).toEqual([1, 2]);
  });
});
