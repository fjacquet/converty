import { describe, expect, it } from "vitest";
import { calculateDCPFilesize } from "@/lib/converters/video/dcp-filesize";

function run(minutes: number, res: "2k" | "4k") {
  const r = calculateDCPFilesize(minutes, res);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("DCP filesize", () => {
  it("2K, 120 min, 5.1 24-bit/48 kHz: video 225e9 B + audio 6.2208e9 B — source: DCI DCSS v1.3 max 250 Mbit/s JPEG2000; SMPTE 428-3 PCM 24-bit/48 kHz", () => {
    const r = run(120, "2k");
    expect(r.videoBytes).toBe(225_000_000_000);
    expect(r.audioBytes).toBe(6_220_800_000);
  });

  it.fails("4K DCP video rate is capped at 250 Mbit/s like 2K — source: DCI DCSS (max 250 Mbit/s total for 2K and 4K, 1,302,083 B/frame at 24 fps)", () => {
    // v8-bug: 4K uses 500 Mbps; expected videoBitrate 250, actual 500
    expect(run(120, "4k").videoBitrate).toBe(250);
  });

  it.fails("2K 120 min total = 231.22 GB (decimal) — source: IEC 80000-13 (GB = 10^9 B)", () => {
    // v8-bug: totalGB divides by 1024^3 (GiB): expected 231.22, actual 215.34
    expect(run(120, "2k").totalGB).toBe(231.22);
  });

  it("5.1 audio bitrate = 6912 kbps — source: 6 ch x 48000 Hz x 24 bit", () => {
    expect(run(1, "2k").audioBitrate).toBe(6912);
  });
});
