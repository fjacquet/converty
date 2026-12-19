import { describe, expect, it } from "vitest";
import { calculateDepthOfField } from "@/lib/converters/photo/depth-of-field";

// Expected values: python3 evaluation of Wikipedia Depth_of_field (exact thin-lens: Dn=s(H-f)/(H+s-2f), Df=s(H-f)/(H-s), H=f^2/(Nc)+f)
// https://en.wikipedia.org/wiki/Depth_of_field
describe("depth-of-field (full frame c=0.03 mm)", () => {
  it("50mm f/2.8 at 3 m: H=29.81 m, near 2.729 m, far 3.330 m — source: Wikipedia Depth_of_field formulas", () => {
    const r = calculateDepthOfField(2.8, 50, 3, 1);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.hyperfocalDistance).toBeCloseTo(29.81, 2);
    expect(r.value.nearLimit).toBeCloseTo(2.729, 2);
    expect(r.value.farLimit).toBeCloseTo(3.33, 2);
  });
  it("50mm f/2.8 at 3 m on APS-C 1.5x (c=0.02): H=44.69 m, near 2.814 m, far 3.212 m — source: Wikipedia Depth_of_field", () => {
    const r = calculateDepthOfField(2.8, 50, 3, 1.5);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.hyperfocalDistance).toBeCloseTo(44.69, 2);
    expect(r.value.nearLimit).toBeCloseTo(2.814, 2);
    expect(r.value.farLimit).toBeCloseTo(3.212, 2);
  });
  // v8-bug: near the hyperfocal distance the code mixes H=f^2/Nc+f into the H'=f^2/Nc forms of Dn/Df.
  // 50mm f/8 at 10 m (H=10.467 m): expected far 223.2 m (blur circle at 223.2 m = exactly 0.030 mm), actual 202.6 m.
  it.fails("50mm f/8 at 10 m: far limit 223.2 m — source: Wikipedia Depth_of_field + thin-lens blur-circle check (python)", () => {
    const r = calculateDepthOfField(8, 50, 10, 1);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.farLimit).toBeCloseTo(223.2, 0);
  });
  // v8-bug: focusing exactly at the hyperfocal distance must give far limit = infinity and near = H/2 (5.233 m).
  // Actual: far limit ~2191 m (finite) and near 5.262 m.
  it.fails("focus at hyperfocal 10.4667 m (50mm f/8): far = Infinity, near = H/2 = 5.233 m — source: Wikipedia Hyperfocal_distance", () => {
    const r = calculateDepthOfField(8, 50, 10.466666666666667, 1);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.farLimit).toBe(Number.POSITIVE_INFINITY);
    expect(r.value.nearLimit).toBeCloseTo(5.233, 2);
  });
});
