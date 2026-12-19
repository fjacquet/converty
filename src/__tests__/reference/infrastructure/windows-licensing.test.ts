import { describe, expect, it } from "vitest";
import { calculateWindowsLicensing } from "@/lib/converters/infrastructure/windows-licensing";

// Microsoft Windows Server Licensing Datasheet / "Core-based licensing models":
//  - license all physical cores; minimum 8 core licenses per processor AND 16 per server; sold in 2-core packs (or 16-core packs)
//  - Standard: 2 VMs (OSEs) per fully licensed host; license again for each further 2 VMs ON THAT HOST
//  - US list price WS2022, 16-core license: Standard $1,069, Datacenter $6,155
//    https://www.microsoft.com/licensing/guidance/Core-based-licensing-models
//    https://www.microsoft.com/licensing/terms/productoffering/windowsserverdatacenter/MCA/LicenseModel
const run = (i: Parameters<typeof calculateWindowsLicensing>[0]) => {
  const r = calculateWindowsLicensing(i);
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("windows-licensing reference cases", () => {
  it("1 socket x 4 cores: 16-core per-server minimum -> 8 two-core packs — source: Microsoft core-based licensing", () => {
    const r = run({
      hostCount: 1,
      coresPerCpu: 4,
      socketsPerHost: 1,
      vmCount: 2,
      calculationMode: "compare",
    });
    expect(r.datacenter.corePacksPerHost).toBe(8);
  });

  it("4 sockets x 16 cores = 64 cores -> 32 packs per host — source: Microsoft core-based licensing", () => {
    const r = run({
      hostCount: 1,
      coresPerCpu: 16,
      socketsPerHost: 4,
      vmCount: 2,
      calculationMode: "compare",
    });
    expect(r.datacenter.corePacksPerHost).toBe(32);
  });

  it("Standard, 1 host 32 cores, 4 VMs -> 2 stacked licenses = 32 two-core packs — source: Microsoft Windows Server licensing datasheet", () => {
    const r = run({
      hostCount: 1,
      coresPerCpu: 16,
      socketsPerHost: 2,
      vmCount: 4,
      calculationMode: "compare",
    });
    expect(r.standard.totalCorePacks).toBe(32);
  });

  // v8-bug: ignores the 8-cores-per-processor minimum. 4 sockets x 4 cores = 16 physical cores but
  // MS requires 4 x 8 = 32 core licenses. Expected 16 packs/host, actual 8.
  it.fails("4 sockets x 4 cores: 8-core-per-processor minimum -> 32 licensed cores = 16 packs — source: Microsoft core-based licensing", () => {
    const r = run({
      hostCount: 1,
      coresPerCpu: 4,
      socketsPerHost: 4,
      vmCount: 2,
      calculationMode: "compare",
    });
    expect(r.datacenter.corePacksPerHost).toBe(16);
  });

  // v8-bug: price of a 16-core license ($6,155 Datacenter) is applied per 2-core pack, i.e. 8x too high.
  // Expected $6,155, actual $49,240.
  it.fails("1 host 16 cores Datacenter 2022 costs $6,155 — source: Microsoft WS2022 list price (16-core license)", () => {
    const r = run({
      hostCount: 1,
      coresPerCpu: 16,
      socketsPerHost: 1,
      vmCount: 2,
      calculationMode: "datacenter",
    });
    expect(r.datacenter.totalCost).toBe(6155);
  });

  // v8-bug: same 8x factor. Expected $1,069, actual $8,552.
  it.fails("1 host 16 cores, 2 VMs Standard 2022 costs $1,069 — source: Microsoft WS2022 list price (16-core license)", () => {
    const r = run({
      hostCount: 1,
      coresPerCpu: 16,
      socketsPerHost: 1,
      vmCount: 2,
      calculationMode: "standard",
    });
    expect(r.standard.totalCost).toBe(1069);
  });

  // v8-bug: licenses computed on the cluster VM total (ceil(2/2)=1) instead of per host.
  // Every host needs its own full base license: expected 2 hosts x 8 packs = 16, actual 8 (under-licensing).
  it.fails("Standard, 2 hosts with 1 VM each: every host needs a full license -> 16 packs — source: Microsoft Windows Server licensing datasheet", () => {
    const r = run({
      hostCount: 2,
      coresPerCpu: 16,
      socketsPerHost: 1,
      vmCount: 2,
      calculationMode: "standard",
    });
    expect(r.standard.totalCorePacks).toBe(16);
  });
});
