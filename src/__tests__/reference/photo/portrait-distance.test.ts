import { describe, expect, it } from "vitest";
import { calculatePortraitDistance } from "@/lib/converters/photo/portrait-distance";

// Thin lens: magnification m = f/(s - f) => distance for a frame covering H on a sensor of height h: s = f (1 + H/h)
// (https://en.wikipedia.org/wiki/Thin_lens#Image_formation). Values by python3.
describe("portrait-distance (FF sensor 24 mm high, landscape orientation as coded)", () => {
  it("85mm vertical FOV 16.1 deg; 50mm vertical FOV 27.0 deg — source: Wikipedia Angle_of_view", () => {
    const a = calculatePortraitDistance(85, "headshot");
    const b = calculatePortraitDistance(50, "full-body");
    if (!a.ok || !b.ok) throw new Error("expected ok");
    expect(a.value.fieldOfView).toBeCloseTo(16.1, 1);
    expect(b.value.fieldOfView).toBeCloseTo(27.0, 1);
  });
  it("85mm on APS-C 1.5x has effective 127.5 mm and 'Flattering' compression class — source: crop-factor definition (Wikipedia Crop_factor)", () => {
    const r = calculatePortraitDistance(85, "head-shoulders", 1.5);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.compressionEffect).toBe("Flattering");
  });
  // v8-bug: distance = H / (h/f) ignores the thin-lens "+f" term, so it is 8 % too short at headshot distances.
  // 85mm, 0.30 m frame height, 24 mm sensor: expected 1.1475 m (f(1+H/h)), actual 1.0625 m. 135mm headshot: 1.82 m vs 1.69 m.
  it.fails("85mm headshot (0.30 m frame): 1.15 m — source: Wikipedia Thin_lens (s = f(1+1/m)), python3", () => {
    const r = calculatePortraitDistance(85, "headshot");
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.recommendedDistance).toBeCloseTo(1.15, 1);
  });
  it.fails("135mm headshot (0.30 m frame): 1.82 m — source: Wikipedia Thin_lens (s = f(1+1/m)), python3", () => {
    const r = calculatePortraitDistance(135, "headshot");
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.recommendedDistance).toBeCloseTo(1.82, 1);
  });
});
