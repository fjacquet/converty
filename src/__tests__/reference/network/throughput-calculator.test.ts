import { describe, expect, it } from "vitest";
import { calculateThroughput } from "@/lib/converters/network/throughput-calculator";

const tp = (
  dataSize: number,
  dataSizeUnit: string,
  transferTime: number,
  transferTimeUnit: string
) => {
  const r = calculateThroughput({ dataSize, dataSizeUnit, transferTime, transferTimeUnit });
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("throughput-calculator reference cases", () => {
  it("1250 B in 1 s = 10,000 bit/s — source: definition (1 byte = 8 bits)", () => {
    expect(tp(1250, "B", 1, "s").bitsPerSecond).toBe(10000);
  });

  it("60 s = 1 min: 600 B in 1 min = 80 bit/s — source: SI second/minute", () => {
    expect(tp(600, "B", 1, "min").bitsPerSecond).toBeCloseTo(80, 9);
  });

  // v8-bug: MB is treated as 2^20 bytes while Mbps is decimal. 100 MB in 10 s = 80 Mbps under
  // SI/IEC 80000-13 (MB = 10^6 B; MiB = 2^20 B), as the function's own JSDoc says ("~80 Mbps").
  // Expected 80,000,000 bit/s, actual 83,886,080.
  it.fails("100 MB in 10 s is 80 Mbps — source: IEC 80000-13 / NIST SI prefixes (MB = 10^6 B)", () => {
    expect(tp(100, "MB", 10, "s").bitsPerSecond).toBe(80_000_000);
  });

  // v8-bug: same binary-vs-decimal mix; 1 GB in 8 s = 1 Gbps, actual 1.0737 Gbps.
  it.fails("1 GB in 8 s is 1 Gbps — source: IEC 80000-13 / NIST SI prefixes (GB = 10^9 B)", () => {
    expect(tp(1, "GB", 8, "s").bitsPerSecond).toBe(1_000_000_000);
  });
});
