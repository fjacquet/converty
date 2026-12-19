import { describe, expect, it } from "vitest";
import { classifyIPAddress } from "@/lib/converters/network/ip-classifier";

// Source: RFC 791 §3.2 classful ranges, RFC 1918 §3 private blocks, RFC 6598 shared space, Python ipaddress.
describe("ip-calculator (classifier) reference cases", () => {
  it.each([
    ["8.8.8.8", "A"],
    ["128.0.0.1", "B"],
    ["191.255.0.1", "B"],
    ["192.0.2.1", "C"],
    ["224.0.0.1", "D"],
    ["240.0.0.1", "E"],
  ])("class of %s is %s — source: RFC 791 / RFC 1122 classful ranges", (ip, cls) => {
    expect(classifyIPAddress(ip).ipClass).toBe(cls);
  });

  it.each([
    ["10.0.0.1", true],
    ["172.15.255.255", false],
    ["172.16.0.0", true],
    ["172.31.255.255", true],
    ["172.32.0.1", false],
    ["192.168.1.1", true],
  ])("%s private=%s — source: RFC 1918 §3", (ip, priv) => {
    expect(classifyIPAddress(ip).isPrivate).toBe(priv);
  });

  it("100.64.0.1 (CGNAT) is not publicly routable — source: RFC 6598", () => {
    expect(classifyIPAddress("100.64.0.1").isPublic).toBe(false);
  });

  it("127.0.0.1 is loopback, not public — source: RFC 1122 §3.2.1.3", () => {
    const r = classifyIPAddress("127.0.0.1");
    expect(r.isPublic).toBe(false);
    expect(r.rangeType).toBe("loopback");
  });
});
