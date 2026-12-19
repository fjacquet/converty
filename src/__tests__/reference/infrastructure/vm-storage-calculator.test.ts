import { describe, expect, it } from "vitest";
import { calculateVmStorage } from "@/lib/converters/infrastructure/vm-storage";

// VMware vSphere Resource Management guide: a VM swap file equals configured memory minus memory reservation
// (reservation 0 -> swap = RAM). https://techdocs.broadcom.com/ (vSphere Resource Management, "Swap file")
// 10 VMs x 100 GB disk, 8 GB RAM: provisioned 1000; thin 30% saved -> used 700; snapshots 10% -> 100; swap 80;
// config/log 1 GB x 10 = 10 -> VM 890; + 2 hosts x 8 GB = 906; growth 20% = 181.2 -> 1087.2.
describe("vm-storage reference cases", () => {
  it("swap equals RAM, totals — source: vSphere Resource Management guide + hand computation", () => {
    const r = calculateVmStorage({
      platform: "vmware",
      vmConfigs: [{ diskGb: 100, ramGb: 8, count: 10 }],
      includeSwapFiles: true,
      configLogGbPerVm: 1,
      snapshotPercent: 10,
      hypervisorHosts: 2,
      hypervisorStorageGbPerHost: 8,
      thinProvisioningPercent: 30,
      growthPercent: 20,
    });
    if (!r.ok) throw new Error(r.error);
    expect(r.value.swapGb).toBe(80);
    expect(r.value.totalVmStorageGb).toBe(890);
    expect(r.value.totalRequiredGb).toBeCloseTo(1087.2, 6);
  });

  it("no swap when excluded — source: vSphere Resource Management guide (reservation = RAM -> no swap)", () => {
    const r = calculateVmStorage({
      vmConfigs: [{ diskGb: 50, ramGb: 4, count: 2 }],
      includeSwapFiles: false,
      configLogGbPerVm: 0,
      snapshotPercent: 0,
      hypervisorHosts: 1,
      hypervisorStorageGbPerHost: 0,
      thinProvisioningPercent: 0,
      growthPercent: 0,
    });
    if (!r.ok) throw new Error(r.error);
    expect(r.value.totalRequiredGb).toBe(100);
  });
});
