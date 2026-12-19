import { describe, expect, it } from "vitest";
import { calculateHex } from "@/lib/converters/math/hex";
import { val } from "../_helpers";

describe("hex-calculator reference", () => {
  it("255 → FF / binary 11111111 / octal 377 — source: https://en.wikipedia.org/wiki/Hexadecimal", () => {
    const r = val(calculateHex({ mode: "decimalToHex", decimal: 255 }));
    expect(r.hexadecimal.toUpperCase().replace(/^0X/, "")).toBe("FF");
    expect(r.binary.replace(/\s/g, "")).toBe("11111111");
    expect(r.octal).toBe("377");
  });
  it("DEADBEEF → 3735928559 — source: https://en.wikipedia.org/wiki/Hexspeak", () => {
    expect(val(calculateHex({ mode: "hexToDecimal", hex: "DEADBEEF" })).decimal).toBe(3735928559);
  });
  it("FF + 01 = 100 (256) — source: python hex(0xff+1)", () => {
    const r = val(calculateHex({ mode: "hexOperation", hex: "FF", hex2: "01", operation: "add" }));
    expect(r.operationResult?.decimal).toBe(256);
    expect(r.operationResult?.hex.toUpperCase().replace(/^0X/, "")).toBe("100");
  });
  it("orange #FFA500 = rgb(255,165,0) — source: https://www.w3.org/TR/css-color-4/#named-colors", () => {
    expect(val(calculateHex({ mode: "hexToRgb", hex: "#FFA500" })).rgb).toEqual({
      r: 255,
      g: 165,
      b: 0,
    });
    expect(
      val(calculateHex({ mode: "rgbToHex", rgb: { r: 255, g: 165, b: 0 } }))
        .hexadecimal.toUpperCase()
        .replace(/^#|^0X/, "")
    ).toBe("FFA500");
  });
  it("0xFF AND 0x0F = 0x0F — source: https://en.wikipedia.org/wiki/Bitwise_operation#AND", () => {
    expect(
      val(calculateHex({ mode: "hexOperation", hex: "FF", hex2: "0F", operation: "and" }))
        .operationResult?.decimal
    ).toBe(15);
  });
});
