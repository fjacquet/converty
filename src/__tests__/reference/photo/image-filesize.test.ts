import { describe, expect, it } from "vitest";
import { calculateImageFilesize } from "@/lib/converters/photo/image-filesize";

// Uncompressed size = w*h*bits/8: 24-bit RGB (BMP/TIFF) https://en.wikipedia.org/wiki/BMP_file_format ; 14-bit RAW packed. Values by python3.
describe("image-filesize", () => {
  it("1920x1080 24-bit uncompressed (tiff): 6,220,800 bytes — source: Wikipedia BMP_file_format (row*height*3)", () => {
    const r = calculateImageFilesize(1920, 1080, "tiff");
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.estimatedBytes).toBe(6220800);
  });
  it("6000x4000 24-bit: 72,000,000 bytes; 14-bit RAW uncompressed 42,000,000 bytes — source: w*h*bpp/8", () => {
    const t = calculateImageFilesize(6000, 4000, "tiff");
    const raw = calculateImageFilesize(6000, 4000, "raw");
    if (!t.ok || !raw.ok) throw new Error("expected ok");
    expect(t.value.estimatedBytes).toBe(72000000);
    expect(raw.value.estimatedBytes).toBe(42000000);
    expect(t.value.megapixels).toBeCloseTo(24, 2);
  });
  // v8-bug (display): estimatedMB divides by 1024^2 but is labelled "MB": 72,000,000 bytes shows "68.66 MB"
  // while SI MB (macOS Finder, disk vendors) = 72.00 MB. Expectation per IEC 80000-13 / SI (MB = 10^6 B).
  it.fails("72,000,000 bytes = 72 MB — source: SI prefix / IEC 80000-13 (MB = 10^6 bytes; MiB = 2^20)", () => {
    const t = calculateImageFilesize(6000, 4000, "tiff");
    if (!t.ok) throw new Error("expected ok");
    expect(t.value.estimatedMB).toBeCloseTo(72, 0);
  });
});
