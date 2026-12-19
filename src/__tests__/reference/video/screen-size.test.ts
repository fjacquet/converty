import { describe, expect, it } from "vitest";
import { calculateScreenSize } from "@/lib/converters/video/screen-size";

function run(...a: Parameters<typeof calculateScreenSize>) {
  const r = calculateScreenSize(...a);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("screen size", () => {
  it('55" 16:9 = 47.94" x 26.96" — source: Pythagoras (55 x 16/sqrt(337)); matches rtings/TV size tables (47.9 x 27.0)', () => {
    const r = run(55, 16, 9);
    expect([r.width, r.height]).toEqual([47.94, 26.96]);
  });

  it('27" 2560x1440 = 109 ppi, 27" 3840x2160 = 163 ppi — source: ppi = sqrt(w^2+h^2)/diag (108.79, 163.18)', () => {
    expect(run(27, 16, 9, "inches", 2560, 1440).ppi).toBe(109);
    expect(run(27, 16, 9, "inches", 3840, 2160).ppi).toBe(163);
  });

  it("4:3 diagonal 5 = 4 x 3 — source: 3-4-5 Pythagorean triple", () => {
    const r = run(5, 4, 3);
    expect([r.width, r.height, r.area]).toEqual([4, 3, 12]);
  });
});
