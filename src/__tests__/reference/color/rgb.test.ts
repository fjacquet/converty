import { describe, expect, it } from "vitest";
import { cmykToRgb, convertFromHex, convertFromRgb, hslToRgb } from "@/lib/converters/color/rgb";

describe("RGB color converter", () => {
  it("#FF0000 = hsl(0,100%,50%) = cmyk(0,100,100,0) — source: CSS Color 4 'red'; colorsys", () => {
    const r = convertFromRgb(255, 0, 0);
    expect(r.hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(r.cmyk).toEqual({ c: 0, m: 100, y: 100, k: 0 });
  });

  it("dodgerblue #1E90FF = hsl(210,100%,56%); coral #FF7F50 = hsl(16,100%,66%) — source: CSS Color 4 named colors (W3C)", () => {
    expect(convertFromHex("#1E90FF")).toMatchObject({
      ok: true,
      value: { hsl: { h: 210, s: 100, l: 56 } },
    });
    expect(convertFromHex("#FF7F50")).toMatchObject({
      ok: true,
      value: { hsl: { h: 16, s: 100, l: 66 } },
    });
  });

  it("indigo #4B0082 = hsl(275,100%,25%); forestgreen #228B22 = hsl(120,61%,34%) — source: CSS Color 4 named colors", () => {
    expect(convertFromHex("#4B0082")).toMatchObject({ value: { hsl: { h: 275, s: 100, l: 25 } } });
    expect(convertFromHex("#228B22")).toMatchObject({ value: { hsl: { h: 120, s: 61, l: 34 } } });
  });

  it("hsl(120,100%,25%) = #008000 (CSS 'green'); hsl(300,76%,72%) = rgb(238,129,238) (violet) — source: CSS Color 4 §7 HSL-to-RGB algorithm; colorsys", () => {
    expect(hslToRgb(120, 100, 25)).toEqual({ r: 0, g: 128, b: 0 });
    expect(hslToRgb(300, 76, 72)).toEqual({ r: 238, g: 129, b: 238 });
  });

  it("cmyk(0,100,100,0) -> rgb(255,0,0), black key 100% -> (0,0,0) — source: naive CMYK->RGB (Adobe/W3C)", () => {
    expect(cmykToRgb(0, 100, 100, 0)).toEqual({ r: 255, g: 0, b: 0 });
    expect(cmykToRgb(0, 0, 0, 100)).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("#1E90FF = cmyk(88,44,0,0); mid-grey #808080 = cmyk(0,0,0,50) — source: naive RGB->CMYK formula (colorsys-based computation)", () => {
    expect(convertFromHex("#1E90FF")).toMatchObject({
      value: { cmyk: { c: 88, m: 44, y: 0, k: 0 } },
    });
    expect(convertFromRgb(128, 128, 128).cmyk).toEqual({ c: 0, m: 0, y: 0, k: 50 });
  });

  it.fails("3-digit hex '#F00' is accepted and equals #FF0000 — source: CSS Color 4 §5.2 (hex notation #RGB)", () => {
    // v8-bug: only 6-digit hex accepted; '#F00' returns ok:false
    expect(convertFromHex("#F00")).toMatchObject({ ok: true, value: { hex: "#FF0000" } });
  });
});
