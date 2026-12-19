import { describe, expect, it } from "vitest";
import {
  calculateHypervisorComparison,
  type HypervisorComparisonInput,
} from "@/lib/converters/infrastructure/hypervisor-comparison";

// Broadcom VCF SPD (16-core minimum per CPU) and Microsoft core-based licensing (16-core license list price WS2022 Datacenter $6,155).
//   https://ftpdocs.broadcom.com/cadocs/0/contentimages/VCF_SPD_May2025.pdf
//   https://www.microsoft.com/licensing/guidance/Core-based-licensing-models
const input: HypervisorComparisonInput = {
  vmCount: 20,
  avgVcpusPerVm: 2,
  avgRamPerVm: 8,
  avgStoragePerVm: 100,
  coresPerCpu: 8,
  cpusPerHost: 2,
  ramPerHost: 256,
  storagePerHost: 10000,
  haMode: "none",
  enableReplica: false,
  enableSnapshots: false,
  vcpuRatio: 4,
  ramOvercommit: 1,
  powerCostPerKwh: 0.15,
  hostPowerWatts: 500,
  laborHourlyRate: 100,
  hardwareCostPerHost: 20000,
  hardwareLifespanYears: 5,
  windowsEdition: "datacenter",
};
const get = () => {
  const r = calculateHypervisorComparison(input);
  if (!r.ok) throw new Error(r.error);
  return r.value.platforms;
};

describe("hypervisor-comparison reference cases", () => {
  it("power: 500 W x hosts x 8760 h / 1000 x $0.15 per year — source: kWh definition", () => {
    const p = get()[0];
    expect(p.costs.power.kwhPerYear).toBeCloseTo(p.totalHostsRequired * 500 * 8.76, 6);
    expect(p.costs.power.annual).toBeCloseTo(p.totalHostsRequired * 500 * 8.76 * 0.15, 6);
  });

  it("single host sized for 40 vCPU / 160 GB at 4:1 -> 1 host on every platform — source: arithmetic", () => {
    for (const p of get()) expect(p.totalHostsRequired).toBe(1);
  });

  // v8-bug: VCF licensing ignores the 16-core-per-CPU minimum: 2 CPUs x 8 cores = 16 physical, 32 licensed.
  // expected "32 cores" in the licensing line, actual "16 cores".
  it.fails("VMware licensed cores per host = 2 x max(8,16) = 32 — source: Broadcom VCF SPD May 2025", () => {
    const vmware = get().find((p) => p.platform === "vmware");
    expect(vmware?.costs.licensing.details).toContain("32 cores");
  });

  // v8-bug: Datacenter 16 cores = one 16-core license = $6,155; code multiplies 8 packs x $6,155 = $49,240 per host (5-yr total used here).
  it.fails("Hyper-V Datacenter, 1 host with 16 cores costs $6,155 — source: Microsoft WS2022 list price", () => {
    const hv = get().find((p) => p.platform === "hyperv");
    expect(hv?.costs.licensing.total).toBe(6155);
  });
});
