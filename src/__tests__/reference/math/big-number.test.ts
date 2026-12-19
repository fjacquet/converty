import { describe, expect, it } from "vitest";
import { calculateBigNumber } from "@/lib/converters/math/big-number";
import { val } from "../_helpers";

describe("big-number reference", () => {
  it("2^100 = 1267650600228229401496703205376 — source: https://oeis.org/A001146 / python 2**100", () => {
    expect(val(calculateBigNumber({ mode: "power", numberA: "2", numberB: "100" })).result).toBe(
      "1267650600228229401496703205376"
    );
  });
  it("25! = 15511210043330985984000000 — source: https://oeis.org/A000142", () => {
    expect(val(calculateBigNumber({ mode: "factorial", numberA: "25" })).result).toBe(
      "15511210043330985984000000"
    );
  });
  it("addition beyond 2^53 — 9007199254740993+2 = 9007199254740995 — source: python int", () => {
    expect(
      val(calculateBigNumber({ mode: "add", numberA: "9007199254740993", numberB: "2" })).result
    ).toBe("9007199254740995");
  });
  it("multiplication 123456789123456789 × 987654321987654321 — source: python int", () => {
    expect(
      val(
        calculateBigNumber({
          mode: "multiply",
          numberA: "123456789123456789",
          numberB: "987654321987654321",
        })
      ).result
    ).toBe("121932631356500531347203169112635269");
  });
});
