import { describe, expect, it } from "vitest";
import { calculateZScore } from "@/lib/converters/math/z-score";
import { val } from "../_helpers";

describe("z-score-calculator reference", () => {
  it("x=85 μ=70 σ=10 → z=1.5, percentile 93.32% — source: standard normal table Φ(1.5)=0.9332 https://en.wikipedia.org/wiki/Standard_normal_table", () => {
    const r = val(
      calculateZScore({ mode: "calculate", value: 85, mean: 70, standardDeviation: 10 })
    );
    expect(r.zScore).toBeCloseTo(1.5, 9);
    expect(r.probabilityBelow).toBeCloseTo(0.9332, 3);
    expect(r.probabilityAbove).toBeCloseTo(0.0668, 3);
  });
  it("percentile is reported on the same scale as its label (0..100 for 'percentile') — Φ(1.5)=93.32th percentile", () => {
    const r = val(
      calculateZScore({ mode: "calculate", value: 85, mean: 70, standardDeviation: 10 })
    );
    expect(r.percentile).toBeCloseTo(93.32, 1);
  });
  it("z=1.96 → Φ=0.9750; between -1.96 and 1.96 = 0.9500 — source: https://en.wikipedia.org/wiki/97.5th_percentile_point", () => {
    const r = val(
      calculateZScore({ mode: "fromZScore", zScore: 1.96, mean: 0, standardDeviation: 1 })
    );
    expect(r.probabilityBelow).toBeCloseTo(0.975, 3);
    expect(r.probabilityBetween).toBeCloseTo(0.95, 3);
  });
  it("z=-2 → value 50 for μ=70 σ=10 → value=50, Φ(-2)=0.02275 — source: standard normal table", () => {
    const r = val(
      calculateZScore({ mode: "fromZScore", zScore: -2, mean: 70, standardDeviation: 10 })
    );
    expect(r.value).toBeCloseTo(50, 9);
    expect(r.probabilityBelow).toBeCloseTo(0.02275, 4);
  });
  it("IQ 130 (μ=100 σ=15) → z=2, 97.72% — source: https://en.wikipedia.org/wiki/Intelligence_quotient#Distribution", () => {
    const r = val(
      calculateZScore({ mode: "calculate", value: 130, mean: 100, standardDeviation: 15 })
    );
    expect(r.zScore).toBeCloseTo(2, 9);
    expect(r.probabilityBelow).toBeCloseTo(0.9772, 3);
  });
});
