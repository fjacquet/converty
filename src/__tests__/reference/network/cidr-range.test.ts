import ipaddr from "ipaddr.js";
import { describe, expect, it } from "vitest";
import { calculateCIDRRange, checkIPInRange } from "@/lib/converters/network/cidr-range";

const n6 = (s: string) => ipaddr.parse(s).toNormalizedString();

describe("cidr-range reference cases (RFC 4632, Python ipaddress)", () => {
  it("192.168.10.77/26 range — source: Python ipaddress", () => {
    const r = calculateCIDRRange("192.168.10.77/26");
    expect(r.firstIP).toBe("192.168.10.64");
    expect(r.lastIP).toBe("192.168.10.127");
    expect(r.firstUsable).toBe("192.168.10.65");
    expect(r.lastUsable).toBe("192.168.10.126");
    expect(r.usableHosts).toBe(62n);
  });

  it("/32 is a single host route — source: RFC 4632 §3.1", () => {
    const r = calculateCIDRRange("203.0.113.9/32");
    expect(r.totalHosts).toBe(1n);
    expect(r.firstIP).toBe("203.0.113.9");
    expect(r.lastIP).toBe("203.0.113.9");
  });

  it.fails("IPv6 2001:db8:1:2:3:4:5:6/64 first/last — source: RFC 4291 + Python ipaddress", () => {
    // v8-bug: boundary hextet not masked when prefix is a multiple of 16; expected first 2001:db8:1:2::, actual 2001:db8:1:2:3::
    const r = calculateCIDRRange("2001:db8:1:2:3:4:5:6/64");
    expect(n6(r.firstIP)).toBe(n6("2001:db8:1:2::"));
    expect(n6(r.lastIP)).toBe(n6("2001:db8:1:2:ffff:ffff:ffff:ffff"));
  });

  it("IP-in-range 172.16.15.255 in 172.16.0.0/20, 172.16.16.0 not — source: Python ipaddress", () => {
    expect(checkIPInRange("172.16.15.255", "172.16.0.0/20").isInRange).toBe(true);
    expect(checkIPInRange("172.16.16.0", "172.16.0.0/20").isInRange).toBe(false);
  });
});
