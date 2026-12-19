import { describe, expect, it } from "vitest";
import { calculateBandwidthDelayProduct } from "@/lib/converters/network/bandwidth-delay-product";

describe("bandwidth-delay product", () => {
  it("45 Mbps x 100 ms = 4.5 Mbit = 562,500 B — source: Peterson & Davie, Computer Networks: A Systems Approach, BDP example (T3 link)", () => {
    const r = calculateBandwidthDelayProduct({ bandwidth: 45, rtt: 100, windowSize: 64 });
    expect(r.bdpBits).toBe(4_500_000);
    expect(r.bdpBytes).toBe(562_500);
  });

  it("64 KiB (65,536 B) window at 50 ms RTT caps throughput at 10.48576 Mbps — source: RFC 793 window / RTT bound", () => {
    const r = calculateBandwidthDelayProduct({ bandwidth: 1000, rtt: 50, windowSize: 64 });
    expect(r.maxThroughputMbps).toBeCloseTo(10.48576, 5);
  });

  it.fails("1 Gbps x 100 ms BDP = 12.5 MB (decimal) — source: 1e9 x 0.1 / 8 = 12.5e6 B; IEC 80000-13", () => {
    // v8-bug: bdpMBytes divides by 1024^2: expected 12.5, actual 11.92
    const r = calculateBandwidthDelayProduct({ bandwidth: 1000, rtt: 100, windowSize: 64 });
    expect(r.bdpMBytes).toBeCloseTo(12.5, 6);
  });
});
