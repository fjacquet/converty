import { describe, expect, it } from "vitest";
import { convertLatency } from "@/lib/converters/network/latency-converter";

// SI prefixes — source: BIPM SI Brochure §3 (milli 1e-3, micro 1e-6, nano 1e-9).
const conv = (v: number, u: string) => {
  const r = convertLatency(v, u);
  if (!r.ok) throw new Error(r.error);
  return Object.fromEntries(r.value.conversions.map((c) => [c.unit.id, c.value]));
};

describe("latency-converter reference cases", () => {
  it("1 ms = 1000 us = 1,000,000 ns = 0.001 s — source: BIPM SI prefixes", () => {
    const c = conv(1, "ms");
    expect(c.s).toBeCloseTo(0.001, 12);
    expect(c.us).toBeCloseTo(1000, 9);
    expect(c.ns).toBeCloseTo(1e6, 6);
  });

  it("2.5 s = 2500 ms — source: BIPM SI prefixes", () => {
    expect(conv(2.5, "s").ms).toBeCloseTo(2500, 9);
  });

  it("250 us = 0.25 ms = 250,000 ns — source: BIPM SI prefixes", () => {
    const c = conv(250, "us");
    expect(c.ms).toBeCloseTo(0.25, 12);
    expect(c.ns).toBeCloseTo(250000, 6);
  });
});
