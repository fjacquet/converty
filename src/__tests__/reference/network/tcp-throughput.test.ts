import { describe, expect, it } from "vitest";
import { calculateBandwidthDelayProduct } from "@/lib/converters/network/bandwidth-delay-product";
import { calculateTcpThroughput } from "@/lib/converters/network/tcp-throughput";

// NOTE: these two calculators are served under /data/ (registry subcategory "network"), not /network/.
// Mathis, Semke, Mahdavi, Ott 1997, "The Macroscopic Behavior of the TCP Congestion Avoidance Algorithm",
// ACM CCR 27(3): BW <= (MSS/RTT) * (C/sqrt(p)), C = sqrt(3/2) ~ 1.2247 (periodic loss, ACK every packet).
const C = Math.sqrt(1.5);

describe("tcp-throughput (Mathis) reference cases", () => {
  it("MSS 1460, RTT 100 ms, p = 1% , C = sqrt(3/2) -> 1.43 Mbps — source: Mathis et al. 1997 (hand computation)", () => {
    // 1460*8 bit /0.1 s * 1.2247/0.1 = 1.4306 Mbps
    const r = calculateTcpThroughput({ mss: 1460, rtt: 100, lossRate: 1, cFactor: C });
    expect(r.throughputMbps).toBeCloseTo(1.4306, 3);
  });

  it("MSS 1460, RTT 50 ms, p = 0.01% , C = sqrt(3/2) -> 28.6 Mbps — source: Mathis et al. 1997", () => {
    const r = calculateTcpThroughput({ mss: 1460, rtt: 50, lossRate: 0.01, cFactor: C });
    expect(r.throughputMbps).toBeCloseTo(28.61, 1);
  });
});

describe("bandwidth-delay-product reference cases", () => {
  it("1 Gbps x 10 ms RTT = 1.25 MB (decimal) = 1,250,000 bytes — source: RFC 1323 / RFC 7323 §1.1 definition BDP = BW x RTT", () => {
    const r = calculateBandwidthDelayProduct({ bandwidth: 1000, rtt: 10, windowSize: 64 });
    expect(r.bdpBytes).toBeCloseTo(1_250_000, 6);
  });

  it("64 KiB window at 100 ms caps throughput at 5.24 Mbps — source: RFC 7323 §2.1 (window 65535 B / RTT)", () => {
    const r = calculateBandwidthDelayProduct({ bandwidth: 100, rtt: 100, windowSize: 64 });
    expect(r.maxThroughputMbps).toBeCloseTo((64 * 1024 * 8) / 0.1 / 1e6, 6);
  });
});
