import { describe, expect, it } from "vitest";
import { calculateCoC } from "@/lib/converters/photo/circle-of-confusion";

// 30 cycles/degree = 60 pixels/degree = 1 arcminute per pixel (https://en.wikipedia.org/wiki/Visual_acuity ,
// https://en.wikipedia.org/wiki/Retina_display). c = d*tan(1')/enlargement. Values by python3.
const ff8x10 = { sensorWidth: 36, printWidth: 254, viewingDistance: 250, visualAcuity: 30 };
describe("circle-of-confusion", () => {
  it("FF, 8x10 print (254 mm), 250 mm, 30 cpd: CoC 0.0103 mm, enlargement 7.1x — source: Wikipedia Visual_acuity (1 arcmin)", () => {
    const r = calculateCoC(ff8x10);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.coc).toBeCloseTo(0.0103, 4);
    expect(r.value.cocMicrons).toBeCloseTo(10.3, 1);
    expect(r.value.enlargementFactor).toBeCloseTo(7.1, 1);
  });
  it("FF standard CoC = diagonal/1500 = 0.0288 mm — source: Wikipedia Circle_of_confusion (d/1500)", () => {
    const r = calculateCoC(ff8x10);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.standardCoc).toBeCloseTo(0.0288, 4);
  });
  // v8-bug: standardCoc assumes a 3:2 sensor (height = 2/3 width). Micro Four Thirds 17.3x13 mm: diagonal 21.64 mm,
  // expected 21.64/1500 = 0.0144 mm, actual 0.0139 mm (not 4:3-aware; no sensorHeight input).
  it.fails("Micro 4/3 (17.3x13) standard CoC = 0.0144 mm — source: Wikipedia Circle_of_confusion (d/1500), sensor size Wikipedia Four_Thirds_system", () => {
    const r = calculateCoC({ ...ff8x10, sensorWidth: 17.3 });
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.standardCoc).toBeCloseTo(0.0144, 4);
  });
  // v8-bug: print resolution and required megapixels are 2x / 4x too high. 30 cpd at 250 mm = 30 cycles per 4.36 mm
  // = 6.9 lp/mm (code: 13.8). 254 mm print at 60 px/deg-equivalent (0.0727 mm/px) = 3494 px wide on a 3:2 sensor = 8.1 MP (code: ~32.5 MP).
  it.fails("FF 8x10 at 250 mm, 30 cpd: 6.9 lp/mm on print — source: definition of cycles/degree (python3)", () => {
    const r = calculateCoC(ff8x10);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.printResolution).toBeCloseTo(6.9, 1);
  });
  it.fails("FF 8x10 at 250 mm, 30 cpd: ~8.1 MP needed — source: Wikipedia Retina_display (60 pixels/degree), python3", () => {
    const r = calculateCoC(ff8x10);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.sensorResolutionRequired).toBeCloseTo(8.1, 0);
  });
});
