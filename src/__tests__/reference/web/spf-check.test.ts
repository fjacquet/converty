import { describe, expect, it } from "vitest";
import { parseSPF } from "@/lib/converters/web/spf-check";

const RFC = "RFC 7208";

describe("spf-check reference cases (record parsing only; no DNS)", () => {
  it(`include / a / mx / redirect / ptr / exists each count one DNS lookup; ip4, ip6, all do not — source: ${RFC} §4.6.4`, () => {
    expect(parseSPF("v=spf1 include:_spf.google.com ~all").lookupCount).toBe(1);
    expect(parseSPF("v=spf1 a mx -all").lookupCount).toBe(2);
    expect(parseSPF("v=spf1 ip4:192.0.2.0/24 ip4:198.51.100.7 -all").lookupCount).toBe(0);
    expect(
      parseSPF("v=spf1 a:mail.example.com mx:example.org ptr exists:%{i}.example.com -all")
        .lookupCount
    ).toBe(4);
    expect(parseSPF("v=spf1 redirect=_spf.example.com").lookupCount).toBe(1);
  });

  it(`qualifiers and values: '-all', '~all', 'ip4:192.0.2.0/24', 'include:a.example' — source: ${RFC} §4.6.2, §5`, () => {
    const r = parseSPF("v=spf1 ip4:192.0.2.0/24 include:a.example.com ~all");
    expect(r.mechanisms[0]).toMatchObject({ type: "ip4", qualifier: "+", value: "192.0.2.0/24" });
    expect(r.mechanisms[1]).toMatchObject({ type: "include", value: "a.example.com" });
    expect(r.mechanisms[2]).toMatchObject({ type: "all", qualifier: "~" });
    expect(r.isValid).toBe(true);
  });

  it(`11 include mechanisms exceed the limit of 10 DNS lookups -> invalid (permerror) — source: ${RFC} §4.6.4`, () => {
    const rec = `v=spf1 ${Array.from({ length: 11 }, (_, i) => `include:s${i}.example.com`).join(" ")} -all`;
    const r = parseSPF(rec);
    expect(r.lookupCount).toBe(11);
    expect(r.isValid).toBe(false);
    expect(
      parseSPF(
        `v=spf1 ${Array.from({ length: 10 }, (_, i) => `include:s${i}.example.com`).join(" ")} -all`
      ).isValid
    ).toBe(true);
  });

  it(`'+all' and 'ptr' are flagged; a record without 'v=spf1' is invalid — source: ${RFC} §5.1 (+all matches everything), §5.5 (ptr SHOULD NOT be used), §4.5`, () => {
    expect(parseSPF("v=spf1 +all").issues.join(" ")).toMatch(/\+all/);
    expect(parseSPF("v=spf1 ptr -all").issues.join(" ")).toMatch(/ptr/);
    expect(parseSPF("google-site-verification=abc").isValid).toBe(false);
  });

  // v8-bug: mechanism is split with split(":", 2), which in JS DROPS the remainder: 'ip6:2001:db8::/32' -> value '2001'.
  it.fails("ip6:2001:db8::/32 keeps its full value — source: RFC 7208 §5.6 (ip6 mechanism takes an IPv6 network)", () => {
    expect(parseSPF("v=spf1 ip6:2001:db8::/32 -all").mechanisms[0].value).toBe("2001:db8::/32");
  });

  // v8-bug: 'a/24' and 'mx/24' (dual-cidr, no domain) are not recognised, so lookups are undercounted (0 instead of 2).
  it.fails("'a/24 mx/24' count as 2 DNS lookups — source: RFC 7208 §5.3/§5.4 (a/mx mechanisms with dual-cidr-length), §4.6.4", () => {
    expect(parseSPF("v=spf1 a/24 mx/24 -all").lookupCount).toBe(2);
  });

  // v8-bug: matching is case-sensitive: 'INCLUDE:' / '-ALL' are not recognised (lookups 0, 'all' missing).
  it.fails("mechanism names are case-insensitive: 'v=spf1 INCLUDE:_spf.google.com -ALL' has 1 lookup — source: RFC 7208 §4.6.1 / §12 (names are case-insensitive)", () => {
    const r = parseSPF("v=spf1 INCLUDE:_spf.google.com -ALL");
    expect(r.lookupCount).toBe(1);
    expect(r.mechanisms.some((m) => m.type === "all")).toBe(true);
  });
});
