import { describe, expect, it } from "vitest";
import { COMMON_BITRATES } from "@/lib/converters/video/common-bitrates";

const get = (name: string) => COMMON_BITRATES.find((b) => b.name === name)?.bitrateMbps;

describe("common bitrates table", () => {
  it("ProRes 1080p29.97 rates 45/102/147/220/330/500 Mbps — source: Apple ProRes White Paper (Proxy, LT, 422, HQ, 4444, 4444 XQ)", () => {
    expect([
      get("ProRes 422 Proxy"),
      get("ProRes 422 LT"),
      get("ProRes 422"),
      get("ProRes 422 HQ"),
      get("ProRes 4444"),
      get("ProRes 4444 XQ"),
    ]).toEqual([45, 102, 147, 220, 330, 500]);
  });

  it("DNxHD 36/145/220 Mbps — source: Avid DNxHD data rate chart (HD Data Rates.pdf)", () => {
    expect([get("DNxHD 36"), get("DNxHD 145"), get("DNxHD 220")]).toEqual([36, 145, 220]);
  });

  it.fails("DNxHR HQ at UHD 29.97 is ~833 Mbps, not 220 — source: Avid KB 'DNxHR Codec Bandwidth Specifications' (104.08 MB/s)", () => {
    // v8-bug: table lists DNxHR LB/SQ/HQ (4K) as 80/150/220 Mbps (the 1080p DNxHD figures); Avid UHD 29.97: 171/551/833 Mbps
    expect(get("DNxHR HQ")).toBeGreaterThan(800);
  });

  it.fails("DCP 2K and 4K both max 250 Mbps — source: DCI DCSS v1.3 (max JPEG2000 rate 250 Mbit/s)", () => {
    // v8-bug: 'DCP 4K' listed at 500 Mbps
    expect([get("DCP 2K"), get("DCP 4K")]).toEqual([250, 250]);
  });

  it("Blu-ray max video 40 Mbps, DV25 25 Mbps, DVCPRO50 50 Mbps, DVCPRO HD 100 Mbps — source: Blu-ray Disc Association spec / SMPTE 314M, 370M", () => {
    expect([get("Blu-ray Max"), get("DV25"), get("DVCPRO50"), get("DVCPRO HD")]).toEqual([
      40, 25, 50, 100,
    ]);
  });

  it.fails("DVD video maximum is 9.8 Mbps — source: DVD-Video spec (max video 9.8 Mbit/s, total 10.08)", () => {
    // v8-bug: 'DVD MPEG-2' = 8 Mbps (typical, not max); expected 9.8 per spec
    expect(get("DVD MPEG-2")).toBe(9.8);
  });
});
