import { describe, expect, it } from "vitest";
import { calculateHypervConsolidation } from "@/lib/converters/infrastructure/hyperv-consolidation";

// Microsoft Windows Server licensing (same rules as windows-licensing): 16-core license list price WS2022
// Standard $1,069 / Datacenter $6,155; 2 VMs per Standard license per fully licensed host.
//   https://www.microsoft.com/licensing/guidance/Core-based-licensing-models
const BASE = {
  vmCount: 10,
  avgVcpusPerVm: 2,
  avgRamPerVm: 8,
  avgStoragePerVm: 100,
  haMode: "none" as const,
  enableReplica: false,
  diskType: "fixed" as const,
  enableSnapshots: false,
  coresPerCpu: 16,
  cpusPerHost: 2,
  ramPerHost: 512,
  storagePerHost: 20000,
  vcpuRatio: 4,
  ramOvercommit: 1,
};
const run = (o = {}) => {
  const r = calculateHypervConsolidation({ ...BASE, ...o });
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("hyperv-consolidation reference cases", () => {
  it("1 host with 32 cores needs 16 two-core packs of Datacenter — source: Microsoft core-based licensing", () => {
    const r = run();
    expect(r.hostsRequired).toBe(1);
    expect(r.licensing.datacenter.corePacksRequired).toBe(16);
  });

  it("N+1 adds exactly one spare host — source: standard failover sizing (vSphere/Hyper-V clustering docs)", () => {
    expect(run({ haMode: "n_plus_1" }).hostsRequired).toBe(2);
  });

  // v8-bug: $6,155 (16-core license price) applied per 2-core pack. 32 cores = 2 x 16-core licenses = $12,310; actual $98,480.
  it.fails("32-core host Datacenter 2022 costs $12,310 — source: Microsoft WS2022 list price $6,155 per 16 cores", () => {
    expect(run().licensing.datacenter.totalCost).toBe(12310);
  });

  // v8-bug: $1,069 per 2-core pack. 10 VMs -> 5 stacked licenses x 32 cores (2 x $1,069) = $10,690; actual $85,520.
  it.fails("32-core host Standard 2022 for 10 VMs costs $10,690 — source: Microsoft WS2022 list price $1,069 per 16 cores", () => {
    expect(run().licensing.standard.totalCost).toBe(10690);
  });
});
