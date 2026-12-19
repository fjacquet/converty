import { describe, expect, it } from "vitest";
import { calculateVideoFileSize, durationToSeconds } from "@/lib/converters/video/video-file-size";

function run(duration: number, bitrateMbps: number, audioBitrateKbps?: number) {
  const r = calculateVideoFileSize({ duration, bitrateMbps, audioBitrateKbps });
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("video file size", () => {
  it("2 h at 8 Mbps video + 192 kbps audio = 7,372,800,000 bytes — source: size = bitrate x t / 8", () => {
    const r = run(durationToSeconds(2, 0, 0), 8, 192);
    expect(r.totalBytes).toBe(7_372_800_000);
    expect(r.videoBytes).toBe(7_200_000_000);
  });

  it.fails("2 h at 8 Mbps + 192 kbps = 7.373 GB (decimal) — source: IEC 80000-13 (GB = 10^9 B)", () => {
    // v8-bug: totalGB divides by 1024^3: expected 7.373, actual 6.866 (and formatted '6.87 GB')
    expect(run(7200, 8, 192).totalGB).toBe(7.373);
  });

  it("10 s at 10 Mbps, no extra audio ~ 12.5 MB + 0.24 MB audio — source: 10e6 x 10 / 8 = 12,500,000 B", () => {
    expect(run(10, 10, 192).videoBytes).toBe(12_500_000);
  });
});
