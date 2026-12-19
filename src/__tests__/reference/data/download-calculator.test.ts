import { describe, expect, it } from "vitest";
import { calculateDownloadTime } from "@/lib/converters/data/download-calculator";

function run(size: number, su: string, bw: number, bu: string) {
  const r = calculateDownloadTime(size, su, bw, bu);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("download time calculator", () => {
  it("1,000,000 B at 8 Mbps = 1 s — source: t = bytes x 8 / bit-rate", () => {
    expect(run(1000000, "B", 8, "mbps").totalSeconds).toBe(1);
  });

  it.fails("4 GB at 100 Mbps = 320 s = 5m 20s — source: 4e9 B x 8 / 1e8 bps (IEC 80000-13: GB = 10^9 B)", () => {
    // v8-bug: file-size 'GB' is 1024^3 while Mbps is 10^6; expected 320 s, actual 343.6 s
    const r = run(4, "GB", 100, "mbps");
    expect(r.totalSeconds).toBe(320);
    expect(r.formatted).toBe("5m 20s");
  });

  it.fails("1 GB at 1 Gbps = 8 s — source: 1e9 B x 8 / 1e9 bps", () => {
    // v8-bug: expected 8, actual 8.59 (GB = 2^30)
    expect(run(1, "GB", 1, "gbps").totalSeconds).toBe(8);
  });

  it("formatting: 3725 s = '1h 2m 5s' — source: Python divmod(3725,60)", () => {
    const r = run(3725 * 1000, "B", 8, "kbps");
    expect(r.formatted).toBe("1h 2m 5s");
  });
});
