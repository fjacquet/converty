import { describe, expect, it } from "vitest";
import { calculateFrameRateConversion } from "@/lib/converters/video/frame-rate";

function run(a: number, b: number) {
  const r = calculateFrameRateConversion(a, b);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("frame-rate converter", () => {
  it("24 -> 25 fps (PAL speed-up) = +4.17% speed, -4% duration — source: ratio 25/24; EBU/BBC PAL speed-up convention", () => {
    const r = run(24, 25);
    expect([r.speedChange, r.durationChange, r.conversionMethod]).toEqual([
      4.17,
      -4,
      "Speed adjustment",
    ]);
  });

  it("30 -> 60 fps is plain frame duplication, 60 -> 30 frame dropping — source: integer ratio", () => {
    expect(run(30, 60).conversionMethod).toBe("Frame duplication");
    expect(run(60, 30).conversionMethod).toBe("Frame dropping");
  });

  it("24 -> 24000/1001 fps (23.976) = -0.1% speed, +0.1% duration — source: SMPTE ST 12 / NTSC 1000/1001 pulldown", () => {
    const r = run(24, 24000 / 1001);
    expect([r.speedChange, r.durationChange]).toEqual([-0.1, 0.1]);
  });

  it.fails("24 -> 24000/1001 is NOT 'None required' — it needs a 0.1% slowdown — source: SMPTE 1000/1001 rate offset", () => {
    // v8-bug: |ratio-1| = 0.000999 < 0.001 threshold so exact 23.976 is reported 'None required'; the 23.976 literal preset is not (0.001000..1)
    expect(run(24, 24000 / 1001).conversionMethod).not.toBe("None required");
  });

  it("24 -> 30 fps = +25% speed — source: ratio 30/24 = 1.25", () => {
    expect(run(24, 30).speedChange).toBe(25);
  });
});
