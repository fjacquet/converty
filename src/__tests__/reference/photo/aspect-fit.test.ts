import { describe, expect, it } from "vitest";
import { calculateAspectFit } from "@/lib/converters/photo/aspect-fit";

// CSS object-fit: contain semantics (https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit). Values by python3.
describe("aspect-fit", () => {
  it("1920x1080 image on iPhone 1179x2556: 1179x663, bars 946 px top/bottom, fill 25.9 % — source: object-fit: contain", () => {
    const r = calculateAspectFit(1920, 1080, 1179, 2556);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.fittedWidth).toBe(1179);
    expect(r.value.fittedHeight).toBe(663);
    expect(r.value.letterboxSize).toBe(946);
    expect(r.value.fillPercentage).toBeCloseTo(25.9, 1);
  });
  it("4:3 1600x1200 image on 1920x1080: 1440x1080, pillarbox 240 px, scale 0.9 — source: object-fit: contain", () => {
    const r = calculateAspectFit(1600, 1200, 1920, 1080);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.fittedWidth).toBe(1440);
    expect(r.value.letterboxSize).toBe(240);
    expect(r.value.scale).toBeCloseTo(0.9, 3);
  });
  it("same ratio: exact fit, no letterbox — source: object-fit: contain", () => {
    const r = calculateAspectFit(1280, 720, 3840, 2160);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.letterboxing).toBe("none");
    expect(r.value.fillPercentage).toBe(100);
  });
});
