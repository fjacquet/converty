import { describe, expect, it } from "vitest";
import { calculateFootLambert } from "@/lib/converters/video/foot-lambert";

function run(...a: Parameters<typeof calculateFootLambert>) {
  const r = calculateFootLambert(...a);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("foot-lambert", () => {
  it.fails("14 fL = 47.97 cd/m2 (1 fL = 3.4262591 cd/m2) — source: NIST SP 811 / SMPTE 196M (14 fL ~ 48 cd/m2)", () => {
    // v8-bug: FL_TO_NITS = 3.426 (truncated): expected 47.97, actual 47.96
    expect(run(14, "fl").nits).toBe(47.97);
  });

  it("48 cd/m2 = 14.01 fL — source: DCI/SMPTE 196M 48 nit reference (48 / 3.4262591)", () => {
    expect(run(48, "nits").footLamberts).toBe(14.01);
  });

  it.fails("10000 lm on a 40 ft x 17 ft screen, gain 1.0 = 14.71 fL — source: fL = lumens x gain / area_ft2 (Wikipedia 'Foot-lambert', projector screen luminance)", () => {
    // v8-bug: formula divides by pi and by gain; expected 14.71, actual 4.68
    expect(run(10000, "lumens", 40, 17, 1.0).footLamberts).toBe(14.71);
  });

  it.fails("14 fL on a 40 ft x 17 ft gain-1.0 screen needs 9520 lm — source: lumens = fL x area / gain", () => {
    // v8-bug: lumens multiplied by pi and gain; expected 9520, actual 29908
    expect(run(14, "fl", 40, 17, 1.0).lumens).toBe(9520);
  });
});
