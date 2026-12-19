import { describe, expect, it } from "vitest";
import { calculateVirtualizationCost } from "@/lib/converters/infrastructure/virtualization-cost";

// Annual energy = IT kW x PUE x 8760 h x $/kWh (PUE = total facility power / IT power, Uptime Institute / ISO/IEC 30134-2).
// Remaining figures by hand: capex 160,000; power 10*1.5*8760*0.15 = 19,710; DC 50*20*12 = 12,000;
// software 20,000+5,000+3,000 = 28,000; labor 100,000 -> opex/yr 159,710.
describe("virtualization-cost reference cases", () => {
  const input = {
    serverCost: 100000,
    storageCost: 50000,
    networkCost: 10000,
    hypervisorLicenseCost: 20000,
    osLicenseCost: 5000,
    backupSoftwareCost: 3000,
    powerCostPerKwh: 0.15,
    totalPowerKw: 10,
    pue: 1.5,
    datacenterCostPerRu: 50,
    totalRackUnits: 20,
    laborCostAnnual: 100000,
    vmCount: 100,
    termYears: 3 as const,
  };

  it("3-year TCO — source: PUE definition ISO/IEC 30134-2 + hand computation", () => {
    const r = calculateVirtualizationCost(input);
    if (!r.ok) throw new Error(r.error);
    expect(r.value.capex).toBe(160000);
    expect(r.value.opexAnnual).toBeCloseTo(159710, 6);
    expect(r.value.tco).toBeCloseTo(639130, 6);
    expect(r.value.costPerVm).toBeCloseTo(6391.3, 6);
    expect(r.value.costPerVmMonthly).toBeCloseTo(177.5361, 4);
  });

  it("cost-breakdown percentages sum to 100 — source: arithmetic identity", () => {
    const r = calculateVirtualizationCost(input);
    if (!r.ok) throw new Error(r.error);
    const p = r.value.percentages;
    expect(p.hardware + p.software + p.power + p.datacenter + p.labor).toBeCloseTo(100, 9);
  });
});
