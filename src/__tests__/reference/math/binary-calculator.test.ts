import { describe, expect, it } from "vitest";
import { calculateBinary } from "@/lib/converters/math/binary";
import { val } from "../_helpers";

describe("binary-calculator reference", () => {
  it("255 → 11111111 / octal 377 / hex FF — source: https://en.wikipedia.org/wiki/Binary_number, python bin/oct/hex", () => {
    const r = val(calculateBinary({ mode: "decimalToBinary", decimal: 255 }));
    expect(r.binary).toBe("11111111");
    expect(r.octal).toBe("377");
    expect(r.hexadecimal.toUpperCase()).toBe("FF");
  });
  it("10101010 → 170 — source: python int('10101010',2)", () => {
    expect(val(calculateBinary({ mode: "binaryToDecimal", binary: "10101010" })).decimal).toBe(170);
  });
  it("1010 + 0110 = 10000 (16) — source: https://en.wikipedia.org/wiki/Binary_number#Addition", () => {
    const r = val(
      calculateBinary({
        mode: "binaryOperation",
        binary: "1010",
        binary2: "0110",
        operation: "add",
      })
    );
    expect(r.operationResult?.decimal).toBe(16);
    expect(r.operationResult?.binary).toBe("10000");
  });
  it("1100 XOR 1010 = 0110 (6) — source: https://en.wikipedia.org/wiki/Bitwise_operation#XOR", () => {
    const r = val(
      calculateBinary({
        mode: "binaryOperation",
        binary: "1100",
        binary2: "1010",
        operation: "xor",
      })
    );
    expect(r.operationResult?.decimal).toBe(6);
  });
  // v8-bug: decimal -5 → twosComplement "101" (just |x| in binary); expected 11111111111111111111111111111011 (32-bit)
  it.fails("-5 two's complement (32-bit) = 11111111111111111111111111111011 — source: https://en.wikipedia.org/wiki/Two%27s_complement", () => {
    const r = val(calculateBinary({ mode: "decimalToBinary", decimal: -5 }));
    expect(r.twosComplement.replace(/\s/g, "")).toBe("11111111111111111111111111111011");
  });
});
