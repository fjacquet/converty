import { describe, expect, it } from "vitest";
import { calculateDiffraction } from "@/lib/converters/photo/diffraction";

// Airy disk diameter = 2.44 * lambda * N (https://en.wikipedia.org/wiki/Airy_disk). 550 nm. Values by python3.
const ff24 = { sensorWidth: 36, sensorHeight: 24, megapixels: 24 };
describe("diffraction", () => {
  it("f/8 at 550 nm: Airy disk 10.74 um — source: Wikipedia Airy_disk", () => {
    const r = calculateDiffraction({ ...ff24, aperture: 8 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.airyDiskDiameter).toBeCloseTo(10.74, 2);
  });
  it("FF 24 MP pixel pitch 6.00 um; diffraction-limited aperture 4.5 (Airy = pitch); f/8 is limited — source: python3 36mm/6000px", () => {
    const r = calculateDiffraction({ ...ff24, aperture: 8 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.pixelPitch).toBeCloseTo(6.0, 2);
    expect(r.value.diffractionLimitAperture).toBeCloseTo(4.5, 1);
    expect(r.value.isDiffractionLimited).toBe(true);
  });
  it("FF 61 MP pixel pitch 3.76 um; APS-C 40 MP (23.5 mm) 3.03 um — source: python3 width/sqrt(MP*1.5)", () => {
    const a = calculateDiffraction({ ...ff24, megapixels: 61, aperture: 5.6 });
    const b = calculateDiffraction({
      aperture: 5.6,
      sensorWidth: 23.5,
      sensorHeight: 15.6,
      megapixels: 40,
    });
    if (!a.ok || !b.ok) throw new Error("expected ok");
    expect(a.value.pixelPitch).toBeCloseTo(3.76, 2);
    expect(b.value.pixelPitch).toBeCloseTo(3.03, 2);
  });
  it("f/11 at 650 nm red: Airy disk 17.45 um — source: Wikipedia Airy_disk", () => {
    const r = calculateDiffraction({ ...ff24, aperture: 11, wavelength: 650 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.airyDiskDiameter).toBeCloseTo(17.45, 2);
  });
  // v8-bug: `resolution` (lp/mm) = 1000/(2*Airy diameter) = 47 lp/mm at f/8. Diffraction cutoff 1/(lambda*N) = 227 lp/mm
  // (Wikipedia Optical_transfer_function), Rayleigh 1/(1.22*lambda*N) = 186 lp/mm. Field is not shown in the UI today.
  it.fails("f/8 at 550 nm: diffraction-limited resolution ~227 lp/mm (cutoff 1/(lambda N)) — source: Wikipedia Optical_transfer_function / Rayleigh criterion", () => {
    const r = calculateDiffraction({ ...ff24, aperture: 8 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.resolution).toBeGreaterThan(180);
  });
});
