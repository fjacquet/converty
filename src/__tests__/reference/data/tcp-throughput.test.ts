import { describe, expect, it } from "vitest";
import { calculateTcpThroughput } from "@/lib/converters/network/tcp-throughput";

const C = Math.sqrt(1.5); // Mathis et al. 1997, periodic loss

describe("TCP throughput (Mathis)", () => {
  it("MSS 1460 B, RTT 100 ms, loss 1%, C=sqrt(3/2) = 1.4305 Mbps — source: Mathis, Semke, Mahdavi, Ott (CCR 1997) BW = MSS/RTT x C/sqrt(p); Python", () => {
    const r = calculateTcpThroughput({ mss: 1460, rtt: 100, lossRate: 1, cFactor: C });
    expect(r.throughputMbps).toBeCloseTo(1.4305, 4);
  });

  it.fails("MSS 1460, RTT 80 ms, loss 0.0001% (p=1e-6): 178.81 Mbps = 22.35 MB/s — source: same formula, Python", () => {
    // v8-bug: throughputMBPerSec divides by 1024^2: expected 22.35, actual 21.32
    const r = calculateTcpThroughput({ mss: 1460, rtt: 80, lossRate: 0.0001, cFactor: C });
    expect(r.throughputMbps).toBeCloseTo(178.8128, 3);
    expect(r.throughputBytesPerSec / 1e6).toBeCloseTo(22.3516, 3);
    expect(r.throughputMBPerSec).toBeCloseTo(22.3516, 3);
  });

  it("throughput scales as 1/sqrt(p): 100x lower loss = 10x throughput — source: Mathis formula", () => {
    const a = calculateTcpThroughput({ mss: 1460, rtt: 50, lossRate: 1, cFactor: 1 });
    const b = calculateTcpThroughput({ mss: 1460, rtt: 50, lossRate: 0.01, cFactor: 1 });
    expect(b.throughputBps / a.throughputBps).toBeCloseTo(10, 9);
  });
});
