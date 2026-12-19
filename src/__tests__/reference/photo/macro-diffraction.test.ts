import { describe, expect, it } from "vitest";
import {
  calculateMacroDiffraction,
  generateEffectiveApertureTable,
} from "@/lib/converters/photo/macro-diffraction";

// Effective f-number N_eff = N (1 + m) (bellows factor; https://en.wikipedia.org/wiki/Magnification#Photography
// and https://en.wikipedia.org/wiki/F-number), light loss = 2*log2(1+m) stops. Values by python3.
const ff24 = { sensorWidth: 36, sensorHeight: 24, megapixels: 24 };
describe("macro-diffraction", () => {
  it("f/8 at 1:1: effective f/16, Airy 21.47 um, light loss 2.0 stops — source: Wikipedia F-number / bellows factor", () => {
    const r = calculateMacroDiffraction({ ...ff24, aperture: 8, magnification: 1 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.effectiveAperture).toBeCloseTo(16, 1);
    expect(r.value.airyDiskDiameter).toBeCloseTo(21.47, 2);
    expect(r.value.lightLossStops).toBeCloseTo(2.0, 1);
  });
  it("f/8 at 0.5x: effective f/12, loss 1.2 stops — source: bellows factor (1+m)^2", () => {
    const r = calculateMacroDiffraction({ ...ff24, aperture: 8, magnification: 0.5 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.effectiveAperture).toBeCloseTo(12, 1);
    expect(r.value.lightLossStops).toBeCloseTo(1.2, 1);
  });
  it("FF 24 MP at 1:1: max marked aperture before diffraction = 6.0/(2.44*0.55*2) = 2.2 — source: python3", () => {
    const r = calculateMacroDiffraction({ ...ff24, aperture: 8, magnification: 1 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.maxApertureForSharpness).toBeCloseTo(2.2, 1);
    expect(r.value.isDiffractionLimited).toBe(true);
  });
  it("effective aperture table f/5.6 at 2:1 = 16.8 — source: N(1+m)", () => {
    const t = generateEffectiveApertureTable([5.6], [2]);
    expect(t[0].effective).toBeCloseTo(16.8, 1);
  });
});
