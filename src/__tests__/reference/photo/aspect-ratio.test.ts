import { describe, expect, it } from "vitest";
import {
  calculateAspectRatio,
  calculateDimensionFromRatio,
} from "@/lib/converters/photo/aspect-ratio";

describe("aspect-ratio", () => {
  it("1920x1080 = 16:9 (1.778); 1080x1350 = 4:5 portrait — source: Wikipedia Aspect_ratio_(image), Instagram 4:5", () => {
    const a = calculateAspectRatio(1920, 1080);
    const b = calculateAspectRatio(1080, 1350);
    if (!a.ok || !b.ok) throw new Error("expected ok");
    expect(a.value.ratio).toBe("16:9");
    expect(a.value.decimal).toBeCloseTo(1.778, 3);
    expect(b.value.ratio).toBe("4:5");
    expect(b.value.isPortrait).toBe(true);
  });
  it("6000x4000 = 3:2; 4000x3000 = 4:3 — source: python3 gcd", () => {
    const a = calculateAspectRatio(6000, 4000);
    const b = calculateAspectRatio(4000, 3000);
    if (!a.ok || !b.ok) throw new Error("expected ok");
    expect(a.value.ratio).toBe("3:2");
    expect(b.value.ratio).toBe("4:3");
  });
  it("16:9 at width 2560 -> height 1440; 3:2 at height 2000 -> width 3000 — source: proportionality", () => {
    const a = calculateDimensionFromRatio(16, 9, 2560);
    const b = calculateDimensionFromRatio(3, 2, undefined, 2000);
    if (!a.ok || !b.ok) throw new Error("expected ok");
    expect(a.value.height).toBe(1440);
    expect(b.value.width).toBe(3000);
  });
});
