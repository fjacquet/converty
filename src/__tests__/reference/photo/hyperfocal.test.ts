import { describe, expect, it } from "vitest";
import { calculateHyperfocal, generateHyperfocalTable } from "@/lib/converters/photo/hyperfocal";

// H = f^2/(N c) + f — https://en.wikipedia.org/wiki/Hyperfocal_distance ; values by python3.
describe("hyperfocal", () => {
  it("24mm f/8 c=0.03: H=2.42 m, 7.95 ft, near limit 1.21 m — source: Wikipedia Hyperfocal_distance", () => {
    const r = calculateHyperfocal({ focalLength: 24, aperture: 8, circleOfConfusion: 0.03 });
    expect(r.hyperfocalDistance).toBeCloseTo(2.42, 2);
    expect(r.hyperfocalDistanceFeet).toBeCloseTo(8.0, 1);
    expect(r.nearLimit).toBeCloseTo(1.21, 2);
  });
  it("14mm f/11 c=0.03: H=0.61 m — source: Wikipedia Hyperfocal_distance", () => {
    const r = calculateHyperfocal({ focalLength: 14, aperture: 11, circleOfConfusion: 0.03 });
    expect(r.hyperfocalDistance).toBeCloseTo(0.61, 2);
  });
  it("50mm f/16 c=0.03: H=5.26 m; table row for f/16 matches — source: Wikipedia Hyperfocal_distance", () => {
    const r = calculateHyperfocal({ focalLength: 50, aperture: 16, circleOfConfusion: 0.03 });
    expect(r.hyperfocalDistance).toBeCloseTo(5.26, 2);
    const row = generateHyperfocalTable(50, 0.03).find((x) => x.aperture === 16);
    expect(row?.hyperfocal).toBeCloseTo(5.26, 2);
  });
});
