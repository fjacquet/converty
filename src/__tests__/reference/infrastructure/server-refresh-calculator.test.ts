import { describe, expect, it } from "vitest";
import { calculateServerRefresh } from "@/lib/converters/infrastructure/server-refresh";

// Invariants from arithmetic + vendor TDP (Intel ARK: Xeon 6980P 128 cores / 500 W).
const base = {
  oldCpuId: "intel-xeon-6980p",
  oldSocketsPerServer: "2",
  oldServerCount: "10",
  newCpuId: "intel-xeon-6980p",
  newSocketsPerServer: "2",
  headroomPct: "0",
  chassisConstraint: "none",
  powerBudgetW: "0",
};
const run = (o = {}) => {
  const r = calculateServerRefresh({ ...base, ...o });
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("server-refresh reference cases", () => {
  it("same CPU, 0% headroom -> same server count; 20 sockets x 128 cores = 2560 cores — source: arithmetic + Intel ARK core count", () => {
    const r = run();
    expect(r.minNewServerCount).toBe(10);
    expect(r.oldFleet.totalCores).toBe(2560);
  });

  it("same CPU, 20% headroom on 10 servers -> exactly 12 servers (no float round-up to 13) — source: arithmetic 10 x 1.2", () => {
    expect(run({ headroomPct: "20" }).minNewServerCount).toBe(12);
  });

  it("1U single-socket chassis halves sockets per server -> 20 servers — source: arithmetic", () => {
    expect(run({ chassisConstraint: "1u-single" }).minNewServerCount).toBe(20);
  });

  // v8-bug: inherits wrong TDP from the CPU table (350 W vs 500 W Intel ARK): 10 servers x 2 x 500 W = 10,000 W, actual 7,000 W.
  it.fails("old fleet TDP for 10 x 2 x Xeon 6980P is 10,000 W — source: Intel ARK 240777 (TDP 500 W)", () => {
    expect(run().oldFleet.totalTdpW).toBe(10000);
  });
});
