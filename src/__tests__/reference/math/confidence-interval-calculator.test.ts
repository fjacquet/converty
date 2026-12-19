import { describe, expect, it } from "vitest";
import { calculateConfidenceInterval } from "@/lib/converters/math/confidence-interval";
import { val } from "../_helpers";

describe("confidence-interval-calculator reference", () => {
  it("mean 50 sd 10 n=100 95% → ±1.96 (z) — source: https://en.wikipedia.org/wiki/Confidence_interval#Basic_steps, OpenStax Statistics ch.8", () => {
    const r = val(
      calculateConfidenceInterval({
        mode: "mean",
        sampleMean: 50,
        standardDeviation: 10,
        sampleSize: 100,
        confidenceLevel: 95,
      })
    );
    expect(r.marginOfError).toBeCloseTo(1.96, 2);
    expect(r.lowerBound).toBeCloseTo(48.04, 2);
    expect(r.upperBound).toBeCloseTo(51.96, 2);
  });
  // v8-bug: df=9 uses the df=5 table entry: t=2.571 shown, expected 2.262 (table has no entries between 5,10,15...; lookup floors)
  it.fails("small sample n=10 mean 100 sd 15 95% uses t(9)=2.262 → ME 10.73 — source: t table https://en.wikipedia.org/wiki/Student%27s_t-distribution#Table_of_selected_values", () => {
    const r = val(
      calculateConfidenceInterval({
        mode: "mean",
        sampleMean: 100,
        standardDeviation: 15,
        sampleSize: 10,
        confidenceLevel: 95,
      })
    );
    expect(r.criticalValue).toBeCloseTo(2.262, 3);
    expect(r.marginOfError).toBeCloseTo(10.73, 2);
  });
  // v8-bug: df=12 uses the df=10 entry (2.228); expected t(12)=2.179
  it.fails("n=13 df=12 95% critical value 2.179 — source: https://en.wikipedia.org/wiki/Student%27s_t-distribution#Table_of_selected_values", () => {
    const r = val(
      calculateConfidenceInterval({
        mode: "mean",
        sampleMean: 0,
        standardDeviation: 1,
        sampleSize: 13,
        confidenceLevel: 95,
      })
    );
    expect(r.criticalValue).toBeCloseTo(2.179, 3);
  });
  it("proportion 40/100 at 95% → SE 0.04899, ME 0.0960 — source: Wald interval, python", () => {
    const r = val(
      calculateConfidenceInterval({
        mode: "proportion",
        successes: 40,
        sampleSize: 100,
        confidenceLevel: 95,
      })
    );
    expect(r.standardError).toBeCloseTo(0.04899, 4);
    expect(r.marginOfError).toBeCloseTo(0.096, 3);
  });
  it("99% z = 2.576 — source: https://en.wikipedia.org/wiki/97.5th_percentile_point / z table", () => {
    const r = val(
      calculateConfidenceInterval({
        mode: "mean",
        sampleMean: 0,
        standardDeviation: 1,
        sampleSize: 100,
        confidenceLevel: 99,
      })
    );
    expect(r.criticalValue).toBeCloseTo(2.576, 3);
  });
  it("difference of means, 95%: (52-48) sd 10/12 n 50/60 → SE 2.0 ME 3.92ish — source: SE=√(s1²/n1+s2²/n2), python", () => {
    const r = val(
      calculateConfidenceInterval({
        mode: "difference",
        sampleMean: 52,
        sampleSize: 50,
        standardDeviation: 10,
        sampleMean2: 48,
        sampleSize2: 60,
        standardDeviation2: 12,
        confidenceLevel: 95,
      })
    );
    expect(r.pointEstimate).toBeCloseTo(4, 9);
    expect(r.standardError).toBeCloseTo(Math.sqrt(100 / 50 + 144 / 60), 4);
  });
});
