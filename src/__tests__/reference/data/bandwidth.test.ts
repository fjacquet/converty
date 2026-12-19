import { describe, expect, it } from "vitest";
import { convertBandwidth } from "@/lib/converters/data/bandwidth";

function run(v: number, u: string) {
  const r = convertBandwidth(v, u);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("bandwidth converter", () => {
  it("100 Mbps = 12.5 MB/s = 100,000 Kbps — source: IEC 80000-13 / SI (1 byte = 8 bit, M = 10^6)", () => {
    const r = run(100, "mbps");
    expect(r.conversions.find((c) => c.unit === "MB/s")?.value).toBe(12.5);
    expect(r.conversions.find((c) => c.unit === "Kbps")?.value).toBe(100000);
  });

  it("1 GB/s = 8 Gbps — source: 1 byte = 8 bits", () => {
    expect(run(1, "GBps").conversions.find((c) => c.unit === "Gbps")?.value).toBe(8);
  });

  it.fails("100 Mbps transfers 1080 GB per day (decimal) — source: 12.5e6 B/s x 86400 s = 1.08e12 B (IEC 80000-13: GB = 10^9 B)", () => {
    // v8-bug: bandwidth.ts:88 uses 1024^3 for 'GB' while data-size.ts uses 1000^3; expected 1080, actual 1005.8
    expect(run(100, "mbps").perDay.GB).toBeCloseTo(1080, 6);
  });

  it.fails("100 Mbps transfers 1.08 TB per day and 32.4 TB per 30 days (decimal) — source: SI prefixes", () => {
    // v8-bug: TB divides by 1024^4: expected 1.08 / 32.4
    const r = run(100, "mbps");
    expect(r.perDay.TB).toBeCloseTo(1.08, 6);
    expect(r.perMonth.TB).toBeCloseTo(32.4, 6);
  });
});
