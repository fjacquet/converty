import { describe, expect, it } from "vitest";
import { calculateMegapixelAspects } from "@/lib/converters/photo/megapixel-aspects";

// w*h = MP*1e6, w/h = a/b. Values by python3 (24 MP).
describe("megapixel-aspects (24 MP)", () => {
  const rows = calculateMegapixelAspects(24);
  const by = (n: string) => rows.find((r) => r.name.startsWith(n));
  it("3:2 = 6000x4000; 4:3 = 5657x4243 — source: python3 sqrt(24e6*b/a)", () => {
    expect([by("3:2")?.width, by("3:2")?.height]).toEqual([6000, 4000]);
    expect([by("4:3")?.width, by("4:3")?.height]).toEqual([5657, 4243]);
  });
  it("16:9 = 6532x3674; 1:1 = 4899x4899 — source: python3", () => {
    expect([by("16:9")?.width, by("16:9")?.height]).toEqual([6532, 3674]);
    expect([by("1:1")?.width, by("1:1")?.height]).toEqual([4899, 4899]);
  });
  it("each row is ~24.0 MP — source: w*h/1e6", () => {
    for (const r of rows) expect(r.megapixels).toBeCloseTo(24, 1);
  });
});
