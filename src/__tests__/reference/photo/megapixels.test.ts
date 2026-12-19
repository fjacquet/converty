import { describe, expect, it } from "vitest";
import {
  calculateDimensionsFromMegapixels,
  calculateMegapixels,
} from "@/lib/converters/photo/megapixels";

describe("megapixels", () => {
  it("Full HD 1920x1080: 2,073,600 px = 2.07 MP, 16:9 — source: Wikipedia 1080p", () => {
    const r = calculateMegapixels(1920, 1080);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.totalPixels).toBe(2073600);
    expect(r.value.megapixels).toBeCloseTo(2.07, 2);
    expect(r.value.aspectRatio).toBe("16:9");
  });
  it("Sony A7R IV 9504x6336: 60.2 MP, 3:2 — source: Sony A7R IV specifications (9504x6336 effective)", () => {
    const r = calculateMegapixels(9504, 6336);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.megapixels).toBeCloseTo(60.2, 1);
    expect(r.value.aspectRatio).toBe("3:2");
    expect(r.value.orientation).toBe("landscape");
  });
  it("4K UHD 3840x2160 = 8.29 MP; 24 MP at 3:2 = 6000x4000 — source: Wikipedia 4K_resolution; python3", () => {
    const r = calculateMegapixels(3840, 2160);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.megapixels).toBeCloseTo(8.29, 2);
    const d = calculateDimensionsFromMegapixels(24, 3, 2);
    if (!d.ok) throw new Error("expected ok");
    expect(d.value).toEqual({ width: 6000, height: 4000 });
  });
});
