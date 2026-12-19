import { describe, expect, it } from "vitest";
import { calculateComposition } from "@/lib/converters/photo/composition";

// AOV = 2 atan(d / 2f) — https://en.wikipedia.org/wiki/Angle_of_view_(photography) ; 36x24 mm, diagonal 43.27 mm.
describe("composition", () => {
  it("50mm FF: 39.6 x 27.0 deg, diagonal 46.8 deg — source: Wikipedia Angle_of_view (50 mm: 39.6, 27.0, 46.8)", () => {
    const r = calculateComposition(50, 3, 1);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.horizontalFOV).toBeCloseTo(39.6, 1);
    expect(r.value.verticalFOV).toBeCloseTo(27.0, 1);
    expect(r.value.fieldOfView).toBeCloseTo(46.8, 1);
  });
  it("24mm FF: 73.7 x 53.1 deg, diagonal 84.1 deg — source: Wikipedia Angle_of_view (24 mm: 73.7, 53.1, 84.1)", () => {
    const r = calculateComposition(24, 3, 1);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.horizontalFOV).toBeCloseTo(73.7, 1);
    expect(r.value.verticalFOV).toBeCloseTo(53.1, 1);
    expect(r.value.fieldOfView).toBeCloseTo(84.1, 1);
  });
  it("35mm on APS-C 1.5x (24x16 mm): 37.8 x 25.8 deg, diagonal 44.8 deg, equivalent 52.5 -> 53 mm — source: python3 2*atan(d/2f)", () => {
    const r = calculateComposition(35, 3, 1.5);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.horizontalFOV).toBeCloseTo(37.8, 1);
    expect(r.value.verticalFOV).toBeCloseTo(25.8, 1);
    expect(r.value.fieldOfView).toBeCloseTo(44.8, 1);
  });
  it("0.5 m subject at 3 m with 50mm FF: frame width 2.16 m => 23.1 % (angle-of-view model) — source: python3 2*s*tan(HFOV/2)", () => {
    const r = calculateComposition(50, 3, 1);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.subjectCoverage).toBeCloseTo(23.1, 1);
  });
});
