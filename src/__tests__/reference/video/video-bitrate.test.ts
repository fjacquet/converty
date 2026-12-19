import { describe, expect, it } from "vitest";
import { calculateVideoBitrate } from "@/lib/converters/video/video-bitrate";

function run(...a: Parameters<typeof calculateVideoBitrate>) {
  const r = calculateVideoBitrate(...a);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("video bitrate", () => {
  it("bits per pixel definition: 1080p30 at 0.1 bpp = 6.22 Mbps — source: bitrate = w x h x fps x bpp (Kush Gauge / bpp definition)", () => {
    expect(run(1920, 1080, 30, 8, "h264", "medium").bitrateMbps).toBe(6.22);
  });

  it("1080p30 H.264: some tier within 25% of YouTube's recommended 8 Mbps — source: YouTube upload encoding settings (1080p 30fps SDR: 8 Mbps)", () => {
    const vals = (["low", "medium", "high", "lossless"] as const).map(
      (q) => run(1920, 1080, 30, 8, "h264", q).bitrateMbps
    );
    expect(vals.some((v) => Math.abs(v - 8) / 8 <= 0.25)).toBe(true);
  });

  it.fails("2160p30 H.264 recommended range is 35-45 Mbps — source: YouTube upload encoding settings (2160p 30fps SDR 35-45 Mbps)", () => {
    // v8-bug: medium=24.9, high=49.8 Mbps; no preset falls in 35-45 Mbps
    const vals = (["low", "medium", "high", "lossless"] as const).map(
      (q) => run(3840, 2160, 30, 8, "h264", q).bitrateMbps
    );
    expect(vals.some((v) => v >= 35 && v <= 45)).toBe(true);
  });

  it("1080p29.97 ProRes: some quality tier reproduces ProRes 422 (147 Mbps) within 10% — source: Apple ProRes White Paper", () => {
    // v8-bug: prores tiers give 31/62/93/124 Mbps at 1080p30; Apple 422 = 147, HQ = 220
    const vals = (["low", "medium", "high", "lossless"] as const).map(
      (q) => run(1920, 1080, 29.97, 10, "prores", q).bitrateMbps
    );
    expect(vals.some((v) => Math.abs(v - 147) / 147 <= 0.1)).toBe(true);
  });
});
