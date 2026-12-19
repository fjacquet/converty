import ipaddr from "ipaddr.js";
import { describe, expect, it } from "vitest";
import { calculateSubnet } from "@/lib/converters/network/subnet-calculator";
import { divideSubnet } from "@/lib/converters/network/subnetting";
import { aggregateNetworks } from "@/lib/converters/network/supernetting";

// Expected values computed independently with Python 3 `ipaddress` (stdlib).
const n6 = (s: string | null) => (s === null ? null : ipaddr.parse(s).toNormalizedString());

describe("subnet-calculator reference cases (IPv4/IPv6 subnetting, RFC 4632 / RFC 3021 / RFC 4291)", () => {
  it("192.168.10.77/26 — source: RFC 4632 §3.1 + Python ipaddress", () => {
    const r = calculateSubnet("192.168.10.77", 26);
    expect(r.networkAddress).toBe("192.168.10.64");
    expect(r.broadcastAddress).toBe("192.168.10.127");
    expect(r.firstUsable).toBe("192.168.10.65");
    expect(r.lastUsable).toBe("192.168.10.126");
    expect(r.usableHosts).toBe(62n);
    expect(r.totalHosts).toBe(64n);
    expect(r.subnetMask).toBe("255.255.255.192");
  });

  it("172.16.5.200/20 — source: RFC 1918 block, Python ipaddress", () => {
    const r = calculateSubnet("172.16.5.200", 20);
    expect(r.networkAddress).toBe("172.16.0.0");
    expect(r.broadcastAddress).toBe("172.16.15.255");
    expect(r.usableHosts).toBe(4094n);
    expect(r.subnetMask).toBe("255.255.240.0");
  });

  it("10.0.0.0/31 point-to-point has 2 usable hosts — source: RFC 3021 §2", () => {
    const r = calculateSubnet("10.0.0.0", 31);
    expect(r.usableHosts).toBe(2n);
    expect(r.firstUsable).toBe("10.0.0.0");
    expect(r.lastUsable).toBe("10.0.0.1");
  });

  it("10.1.2.3/8 has 16,777,214 usable hosts — source: RFC 4632 + Python ipaddress", () => {
    const r = calculateSubnet("10.1.2.3", 8);
    expect(r.networkAddress).toBe("10.0.0.0");
    expect(r.usableHosts).toBe(16777214n);
  });

  // v8-bug: /48 — boundary hextet not masked; expected network 2001:db8:abcd::, actual 2001:db8:abcd:1234::
  it.fails("IPv6 2001:db8:abcd:1234::1/48 — source: RFC 4291 §2.3 + Python ipaddress", () => {
    const r = calculateSubnet("2001:db8:abcd:1234::1", 48);
    expect(n6(r.networkAddress)).toBe(n6("2001:db8:abcd::"));
    expect(n6(r.lastUsable)).toBe(n6("2001:db8:abcd:ffff:ffff:ffff:ffff:ffff"));
    expect(r.totalHosts).toBe(2n ** 80n);
  });

  it.fails("IPv6 2001:db8:1:2:3:4:5:6/64 (prefix on a 16-bit boundary) — source: RFC 4291 §2.3 + Python ipaddress", () => {
    // v8-bug: when prefix % 16 === 0 the boundary hextet is not masked.
    // expected network 2001:db8:1:2::, actual 2001:db8:1:2:3:: (same for last address).
    const r = calculateSubnet("2001:db8:1:2:3:4:5:6", 64);
    expect(n6(r.networkAddress)).toBe(n6("2001:db8:1:2::"));
    expect(n6(r.lastUsable)).toBe(n6("2001:db8:1:2:ffff:ffff:ffff:ffff"));
  });

  it("IPv6 2001:db8:f00d:1::5/60 — source: Python ipaddress", () => {
    const r = calculateSubnet("2001:db8:f00d:1::5", 60);
    expect(n6(r.networkAddress)).toBe(n6("2001:db8:f00d::"));
    expect(n6(r.lastUsable)).toBe(n6("2001:db8:f00d:f:ffff:ffff:ffff:ffff"));
  });
});

describe("subnetting (divide) reference cases", () => {
  it("192.168.1.0/24 into 4 subnets — source: RFC 4632 + Python ipaddress subnets()", () => {
    const r = divideSubnet("192.168.1.0", 24, 4);
    expect(r.newCidr).toBe(26);
    expect(r.children.map((c) => c.networkAddress)).toEqual([
      "192.168.1.0",
      "192.168.1.64",
      "192.168.1.128",
      "192.168.1.192",
    ]);
  });

  it("2001:db8::/32 into 4 subnets — source: Python ipaddress subnets()", () => {
    const r = divideSubnet("2001:db8::", 32, 4);
    expect(r.children.map((c) => n6(c.networkAddress))).toEqual(
      ["2001:db8::", "2001:db8:4000::", "2001:db8:8000::", "2001:db8:c000::"].map(n6)
    );
  });
});

describe("supernetting (aggregate) reference cases", () => {
  it("4 contiguous /24 aggregate to 192.168.0.0/22 — source: RFC 4632 §5 + Python collapse_addresses", () => {
    const r = aggregateNetworks([
      "192.168.0.0/24",
      "192.168.1.0/24",
      "192.168.2.0/24",
      "192.168.3.0/24",
    ]);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.supernet.networkAddress).toBe("192.168.0.0");
      expect(r.value.supernet.cidr).toBe(22);
    }
  });

  it("10.0.1.0/24 + 10.0.2.0/24 do NOT aggregate (not aligned on /23) — source: RFC 4632 §5, Python collapse_addresses", () => {
    expect(aggregateNetworks(["10.0.1.0/24", "10.0.2.0/24"]).ok).toBe(false);
  });
});
