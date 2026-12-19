import { describe, expect, it } from "vitest";
import { calculateVmwareLicensing } from "@/lib/converters/infrastructure/vmware-licensing";

// Broadcom VCF Specific Product Details (May 2025) and VVF SPD (Nov 2025):
//  - subscription per core, minimum 16 cores licensed per CPU
//  - vSAN entitlement: VCF 1 TiB/core, VVF 0.25 TiB/core
//    https://ftpdocs.broadcom.com/cadocs/0/contentimages/VCF_SPD_May2025.pdf
//    https://ftpdocs.broadcom.com/cadocs/0/contentimages/VVF_SPD_November2025.pdf
// List prices (reported partner list prices 2025, Broadcom publishes none): VCF $350, VVF $135, vSphere Std $50 per core/year
//    https://acemq.com/guides/vmware-renewal-guide-2026/
const run = (i: Parameters<typeof calculateVmwareLicensing>[0]) => {
  const r = calculateVmwareLicensing(i);
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("vmware-licensing reference cases", () => {
  it("4 hosts x 2 CPU x 8 cores VCF: 16-core minimum -> 128 licensed cores, 128 TiB vSAN — source: Broadcom VCF SPD May 2025", () => {
    const r = run({
      hostCount: 4,
      cpusPerHost: 2,
      coresPerCpu: 8,
      productType: "vcf",
      termYears: 1,
    });
    expect(r.totalLicensedCores).toBe(128);
    expect(r.vsanEntitlementTib).toBe(128);
    expect(r.annualCost).toBe(128 * 350);
  });

  it("2 hosts x 2 CPU x 24 cores VVF: no rounding above 16 -> 96 cores, 24 TiB vSAN — source: Broadcom VVF SPD Nov 2025", () => {
    const r = run({
      hostCount: 2,
      cpusPerHost: 2,
      coresPerCpu: 24,
      productType: "vvf",
      termYears: 3,
    });
    expect(r.totalLicensedCores).toBe(96);
    expect(r.vsanEntitlementTib).toBe(24);
    expect(r.totalCost).toBe(96 * 135 * 3);
  });

  it("1 host x 2 CPU x 16 cores vSphere Standard: 32 cores x $50 = $1,600/yr, no vSAN — source: acemq 2026 renewal guide", () => {
    const r = run({
      hostCount: 1,
      cpusPerHost: 2,
      coresPerCpu: 16,
      productType: "vsphere-std",
      termYears: 1,
    });
    expect(r.annualCost).toBe(1600);
    expect(r.vsanEntitlementTib).toBeNull();
  });
});
