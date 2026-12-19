import { describe, expect, it } from "vitest";
import {
  calculateFocusStackShots,
  calculateMacroDoF,
  calculateMacroDoFWithFocalLength,
} from "@/lib/converters/photo/macro-dof";

// Close-up DoF = 2 N c (1 + m/P) / m^2 (https://en.wikipedia.org/wiki/Depth_of_field#Close-up , photopills.com/calculators/dof-macro).
// Values by python3.
describe("macro-dof", () => {
  it("f/8, c=0.03, 1:1: total DoF 0.96 mm (0.48 each side) — source: Wikipedia Depth_of_field close-up", () => {
    const r = calculateMacroDoF({ aperture: 8, magnification: 1, coc: 0.03 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.totalDoF).toBeCloseTo(0.96, 2);
    expect(r.value.inFront).toBeCloseTo(0.48, 2);
  });
  it("f/8, c=0.03, 0.5x: total DoF 2.88 mm — source: Wikipedia Depth_of_field close-up", () => {
    const r = calculateMacroDoF({ aperture: 8, magnification: 0.5, coc: 0.03 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.totalDoF).toBeCloseTo(2.88, 2);
  });
  it("100mm lens at 1:1: working distance 200 mm (f(1+1/m)); focus stack 10 mm depth f/8 1:1 = 15 shots at 30% overlap — source: thin lens, python3", () => {
    const r = calculateMacroDoFWithFocalLength(8, 1, 0.03, 100);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.workingDistance).toBe(200);
    expect(calculateFocusStackShots(10, 8, 1, 0.03)).toBe(15);
  });
  // v8-bug: with pupil ratio P != 1 the code uses total = N c (m+1)(P + 1/P)/m^2; the reference is 2 N c (1+m/P)/m^2.
  // f/8, c=0.03, m=1, P=0.5: expected 1.44 mm, actual 1.20 mm. The page exposes the pupil-ratio field.
  it.fails("f/8, c=0.03, 1:1, pupil ratio 0.5: total DoF 1.44 mm — source: Wikipedia Depth_of_field close-up 2Nc(1+m/P)/m^2", () => {
    const r = calculateMacroDoF({ aperture: 8, magnification: 1, coc: 0.03, pupilRatio: 0.5 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.totalDoF).toBeCloseTo(1.44, 2);
  });
});
