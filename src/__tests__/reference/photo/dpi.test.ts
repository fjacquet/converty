import { describe, expect, it } from "vitest";
import { calculateDPI, calculatePixelsToDPI } from "@/lib/converters/photo/dpi";

// pixels = inches * dpi (https://en.wikipedia.org/wiki/Pixel_density). Values by python3.
describe("dpi", () => {
  it('8x10" at 300 dpi: 2400 x 3000 px, 7.2 MP, Excellent — source: Wikipedia Pixel_density', () => {
    const r = calculateDPI(8, 10, 300);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.pixelWidth).toBe(2400);
    expect(r.value.pixelHeight).toBe(3000);
    expect(r.value.megapixels).toBeCloseTo(7.2, 2);
    expect(r.value.printQuality).toBe("Excellent");
  });
  it('A4 (8.27x11.69") at 300 dpi: 2481 x 3507 px, 8.70 MP — source: ISO 216 A4 = 210x297 mm, python3', () => {
    const r = calculateDPI(8.27, 11.69, 300);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.pixelWidth).toBe(2481);
    expect(r.value.pixelHeight).toBe(3507);
    expect(r.value.megapixels).toBeCloseTo(8.7, 1);
  });
  it('6000x4000 px on 30x20": 200 dpi; on 24x16": 250 dpi — source: Wikipedia Pixel_density', () => {
    const a = calculatePixelsToDPI(6000, 4000, 30, 20);
    const b = calculatePixelsToDPI(6000, 4000, 24, 16);
    if (!a.ok || !b.ok) throw new Error("expected ok");
    expect(a.value.effectiveDPI).toBe(200);
    expect(b.value.horizontalDPI).toBe(250);
  });
});
