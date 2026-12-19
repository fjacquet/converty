import { describe, expect, it } from "vitest";
import { calculateAdvancedDoF } from "@/lib/converters/photo/advanced-dof";

// CoC from viewing conditions: c = d*tan(1 arcmin)/enlargement (30 cpd = 1 arcmin/pixel, https://en.wikipedia.org/wiki/Visual_acuity),
// DoF per Wikipedia Depth_of_field. Values by python3.
const base = {
  sensorWidth: 36,
  sensorHeight: 24,
  printWidth: 254,
  viewingDistance: 450,
  visualAcuity: 30,
};
describe("advanced-dof (FF, 8x10 print at 450 mm, 30 cpd => c=0.01855 mm)", () => {
  it("50mm f/5.6 at 3 m: near 2.672 m, far 3.419 m — source: Wikipedia Depth_of_field with c from 1 arcmin", () => {
    const r = calculateAdvancedDoF({ ...base, aperture: 5.6, focalLength: 50, subjectDistance: 3 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.adjustedCoC).toBeCloseTo(0.0186, 3);
    expect(r.value.nearLimit).toBeCloseTo(2.672, 2);
    expect(r.value.farLimit).toBeCloseTo(3.419, 2);
  });
  it("standard CoC = diagonal/1500 = 0.0288 mm; standard DoF near 2.520 far 3.706 — source: Wikipedia Circle_of_confusion", () => {
    const r = calculateAdvancedDoF({ ...base, aperture: 5.6, focalLength: 50, subjectDistance: 3 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.standardCoC).toBeCloseTo(0.0288, 4);
    expect(r.value.comparison.standardNear).toBeCloseTo(2.52, 2);
    expect(r.value.comparison.standardFar).toBeCloseTo(3.706, 2);
  });
  it("85mm f/2.8 at 2 m: near 1.973 far 2.028 — source: Wikipedia Depth_of_field", () => {
    const r = calculateAdvancedDoF({ ...base, aperture: 2.8, focalLength: 85, subjectDistance: 2 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.nearLimit).toBeCloseTo(1.973, 2);
    expect(r.value.farLimit).toBeCloseTo(2.028, 2);
  });
});
