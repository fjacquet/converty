import { describe, expect, it } from "vitest";
import { calculateServerVirtualization } from "@/lib/converters/infrastructure/server-virtualization";

// Hand computation from the tool's stated vSphere assumptions (5% CPU overhead, 2 GiB host reservation);
// the overhead constants themselves are NOT externally sourced (see report).
// 100 VMs x 4 vCPU x 16 GB; host 32 cores/512 GB, 4:1, 80%/80%.
// CPU: 32*0.95*4*0.8 = 97.28 vCPU/host -> ceil(400/97.28) = 5; RAM: (512-2)*0.8 = 408 -> ceil(1600/408) = 4; HA +1 -> 6.
describe("server-virtualization reference cases", () => {
  const input = {
    vmCount: 100,
    vCpuPerVm: 4,
    ramPerVmGb: 16,
    hostCores: 32,
    hostRamGb: 512,
    vCpuToCoreRatio: 4,
    targetCpuUtilization: 80,
    targetRamUtilization: 80,
    highAvailability: true,
  };

  it("host count and HA spare — source: hand computation (arithmetic only)", () => {
    const r = calculateServerVirtualization(input);
    if (!r.ok) throw new Error(r.error);
    expect(r.value.hostsNeededByCpu).toBe(5);
    expect(r.value.hostsNeededByRam).toBe(4);
    expect(r.value.hostsNeededTotal).toBe(6);
    expect(r.value.limitingFactor).toBe("cpu");
  });

  it("vCPU:pCPU consolidation ratio 400 vCPU / (6 x 32) = 2.083 — source: definition vCPU:pCPU ratio (VMware vSphere Resource Mgmt guide)", () => {
    const r = calculateServerVirtualization(input);
    if (!r.ok) throw new Error(r.error);
    expect(r.value.vCpuConsolidationRatio).toBeCloseTo(400 / 192, 6);
  });
});
