import { describe, expect, it } from "vitest";
import { calculateFocalEquivalent } from "@/lib/converters/photo/focal-equivalent";

// Equivalence: same FOV => f_target = f_source * crop_source/crop_target ; same DoF/total light => N_target = N_source * crop_source/crop_target
// https://en.wikipedia.org/wiki/Equivalent_focal_length , https://en.wikipedia.org/wiki/Exposure_(photography)#Equivalent_exposure
// (the app's own info text says "50mm f/1.8 on Full Frame = 33mm f/1.2 on APS-C"). Diagonal FOV by python3.
describe("focal-equivalent", () => {
  it("50mm on FF: diagonal FOV 46.8 deg, 35mm-equivalent 50 mm — source: Wikipedia Angle_of_view (50 mm = 46.8 deg)", () => {
    const r = calculateFocalEquivalent({
      sourceFocalLength: 50,
      sourceAperture: 1.8,
      sourceDistance: 3,
      sourceCropFactor: 1,
      targetCropFactor: 1.5,
    });
    expect(r.sourceFieldOfView).toBeCloseTo(46.8, 1);
    expect(r.sourceEffectiveFocalLength).toBe(50);
  });
  it("FF 50mm -> APS-C (1.5x): focal length 33.3 mm, same FOV — source: Wikipedia Equivalent_focal_length", () => {
    const r = calculateFocalEquivalent({
      sourceFocalLength: 50,
      sourceAperture: 1.8,
      sourceDistance: 3,
      sourceCropFactor: 1,
      targetCropFactor: 1.5,
    });
    expect(r.targetFocalLength).toBeCloseTo(33.3, 1);
    expect(r.targetFieldOfView).toBeCloseTo(46.8, 1);
  });
  it("APS-C 35mm (1.5x) -> FF: focal length 52.5 mm — source: Wikipedia Equivalent_focal_length", () => {
    const r = calculateFocalEquivalent({
      sourceFocalLength: 35,
      sourceAperture: 2.8,
      sourceDistance: 3,
      sourceCropFactor: 1.5,
      targetCropFactor: 1,
    });
    expect(r.targetFocalLength).toBeCloseTo(52.5, 1);
  });
  // v8-bug: target aperture multiplies by target/source instead of source/target.
  // FF f/1.8 -> APS-C 1.5x: expected f/1.2, actual f/2.7 (the page's own text and "wider aperture" explanation say f/1.2).
  it.fails("FF 50mm f/1.8 -> APS-C 1.5x: equivalent aperture f/1.2 — source: Wikipedia Equivalence (photography) / DPReview equivalence", () => {
    const r = calculateFocalEquivalent({
      sourceFocalLength: 50,
      sourceAperture: 1.8,
      sourceDistance: 3,
      sourceCropFactor: 1,
      targetCropFactor: 1.5,
    });
    expect(r.targetAperture).toBeCloseTo(1.2, 1);
  });
  // v8-bug: MFT 25mm f/1.4 (2x) -> FF: expected 50mm f/2.8, actual f/0.7.
  it.fails("MFT 25mm f/1.4 -> FF: 50mm f/2.8 — source: Wikipedia Equivalence (photography)", () => {
    const r = calculateFocalEquivalent({
      sourceFocalLength: 25,
      sourceAperture: 1.4,
      sourceDistance: 3,
      sourceCropFactor: 2,
      targetCropFactor: 1,
    });
    expect(r.targetFocalLength).toBeCloseTo(50, 1);
    expect(r.targetAperture).toBeCloseTo(2.8, 1);
  });
});
