import { describe, expect, it, vi } from "vitest";
import { formatCompact, formatMoney, formatValue } from "@/lib/format/number";

// Expected strings: Intl/CLDR output (Node 26 ICU) for the Swiss locales.
describe("formatValue", () => {
  it.each([
    ["fr-CH", 1234.5, "1'234,5"],
    ["de-CH", 1234.5, "1'234.5"],
    ["it-CH", 1234.5, "1234.5"],
    ["fr-CH", 0.001, "0,001"],
    ["de-CH", 0.001234567, "0.001235"],
    ["de-CH", 12345678.91, "12'345'678.91"],
    ["de-CH", 10.000000000000002, "10"],
    ["de-CH", -3.5, "-3.5"],
  ])("formatValue %s %d", (l, v, s) => expect(formatValue(v, l)).toBe(s));

  it("unit with nbsp", () =>
    expect(formatValue(0.001, "fr-CH", { unit: "L" })).toBe("0,001\u00a0L"));

  it.each([Number.NaN, Number.POSITIVE_INFINITY, -0])("non-displayable %d", (v) =>
    expect(formatValue(v, "fr-CH")).toBe("—")
  );

  it("tiny non-zero never 0", () => expect(formatValue(1e-9, "de-CH")).not.toMatch(/^0$/));
  it("huge values go scientific", () => expect(formatValue(1e15, "de-CH")).toMatch(/E15$/));
});

describe("formatMoney", () => {
  it("money", () => {
    expect(formatMoney(1234.5, "fr-CH", "CHF")).toBe("1'234.50\u00a0CHF");
    expect(formatMoney(1234.5, "de-CH", "CHF")).toBe("CHF\u00a01'234.50");
  });
});

describe("group separator across ICU builds", () => {
  it("forces ASCII apostrophe when the ICU emits U+202F", () => {
    const real = Intl.NumberFormat.prototype.formatToParts;
    const spy = vi.spyOn(Intl.NumberFormat.prototype, "formatToParts").mockImplementation(function (
      this: Intl.NumberFormat,
      v: Parameters<Intl.NumberFormat["formatToParts"]>[0]
    ) {
      return real.call(this, v).map((p) => (p.type === "group" ? { ...p, value: "\u202f" } : p));
    });
    expect(formatMoney(95580.75, "fr-CH", "CHF")).toBe("95'580.75\u00a0CHF");
    expect(formatValue(1234.5, "de-CH")).toBe("1'234.5");
    spy.mockRestore();
  });
});

describe("formatCompact", () => {
  const sp = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");
  it.each([
    ["fr-CH", 1250, "1,3 k"],
    ["fr-CH", 2500, "2,5 k"],
    ["fr-CH", 100000, "100 k"],
    ["de-CH", 1250, "1.3 k"],
    ["de-CH", 2500, "2.5 k"],
    ["de-CH", 100000, "100 k"],
    ["de-CH", 1500000, "1.5 Mio."],
    ["de-CH", 950, "950"],
    ["it-CH", 1250, "1.3K"],
    ["it-CH", 2500, "2.5K"],
    ["it-CH", 100000, "100K"],
    ["en-CH", 1250, "1.3K"],
    ["en-CH", 2500, "2.5K"],
    ["en-CH", 100000, "100K"],
  ])("%s %d -> %s", (locale, value, expected) => {
    expect(sp(formatCompact(value, locale))).toBe(expected);
  });
});
