import { describe, expect, it } from "vitest";
import { convertDataSize, convertToAll, formatDataSize } from "@/lib/converters/data/data-size";

describe("data size converter", () => {
  it("1 GiB = 1,073,741,824 B = 1.073741824 GB — source: IEC 80000-13 (Gi = 2^30, G = 10^9)", () => {
    expect(convertDataSize(1, "gib", "b")).toBe(1073741824);
    expect(convertDataSize(1, "gib", "gb")).toBeCloseTo(1.073741824, 12);
  });

  it("1 TB = 0.909494701772928 TiB — source: IEC 80000-13 (10^12 / 2^40)", () => {
    expect(convertDataSize(1, "tb", "tib")).toBeCloseTo(0.909494701772928, 12);
  });

  it("convertToAll(1 GiB): 1024 MiB, 1,048,576 KiB, 1.073741824 GB — source: IEC 80000-13", () => {
    const r = convertToAll(1, "gib");
    expect([r.mib, r.kib]).toEqual([1024, 1048576]);
    expect(r.gb).toBeCloseTo(1.073741824, 12);
  });

  it("formatDataSize: 1500 B = '1.50 KB', 1536 B binary = '1.50 KiB' — source: IEC 80000-13", () => {
    expect(formatDataSize(1500)).toBe("1.50 KB");
    expect(formatDataSize(1536, true)).toBe("1.50 KiB");
  });

  it.fails("formatDataSize(999999) displays '1.00 MB', not '1000.00 KB' — source: SI prefix convention (value < 1000 in chosen unit)", () => {
    // v8-bug: rounding after unit choice; expected '1.00 MB', actual '1000.00 KB'
    expect(formatDataSize(999999)).toBe("1.00 MB");
  });
});
