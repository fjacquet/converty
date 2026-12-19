// @vitest-environment jsdom
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createCalculatorStore } from "@/stores/calculator-store";

interface In {
  mode: string;
  n: number;
}
const make = () =>
  createCalculatorStore<In, number>({
    name: "t",
    initialValues: { mode: "a", n: 2 },
    normalise: (v) => (["a", "b"].includes(v.mode) ? v : { ...v, mode: "a" }),
    calculate: (v) => ({ ok: true, value: v.n * (v.mode === "a" ? 1 : 10) }),
  });

afterEach(() => window.history.replaceState({}, "", "/"));

describe("createCalculatorStore", () => {
  it("has a result before any setValue", () => {
    expect(make().getState().result).toBe(2);
  });

  it("normalises before computing", () => {
    const s = make();
    s.getState().setValue("mode", "zzz");
    expect(s.getState().values.mode).toBe("a");
    expect(s.getState().result).toBe(2);
  });

  it("reset returns to the computed initial state", () => {
    const s = make();
    s.getState().setValue("n", 5);
    s.getState().reset();
    expect(s.getState().result).toBe(2);
  });

  it("does not read ?z= at creation, only on hydrateFromUrl", () => {
    const z = compressToEncodedURIComponent(JSON.stringify({ mode: "b", n: 3 }));
    window.history.replaceState({}, "", `/?z=${z}`);
    const s = make();
    expect(s.getState().values).toEqual({ mode: "a", n: 2 });
    s.getState().hydrateFromUrl();
    expect(s.getState().values).toEqual({ mode: "b", n: 3 });
    expect(s.getState().result).toBe(30);
  });

  it("normalises URL values and supports legacy ?key=value", () => {
    window.history.replaceState({}, "", "/?mode=zzz&n=7");
    const s = make();
    s.getState().hydrateFromUrl();
    expect(s.getState().values).toEqual({ mode: "a", n: 7 });
    expect(s.getState().result).toBe(7);
  });
});

describe("pristine load, URL sync, corrupt z", () => {
  const failing = (extra = {}) =>
    createCalculatorStore<In, number>({
      name: "f",
      initialValues: { mode: "a", n: 0 },
      calculate: (v) =>
        v.n > 0 ? { ok: true, value: v.n } : { ok: false, error: "required", code: "required" },
      ...extra,
    });

  it("shows no error and no toast on a pristine !ok load, and on hydrate without URL values", async () => {
    const { toast } = await import("sonner");
    const spy = vi.spyOn(toast, "error").mockImplementation(() => "");
    const s = failing({ onCalculationError: () => "boom" });
    s.getState().hydrateFromUrl();
    expect(s.getState().result).toBeNull();
    expect(s.getState().calculationError).toBeUndefined();
    expect(s.getState().errors).toEqual({});
    expect(spy).not.toHaveBeenCalled();
    s.getState().setValue("n", 0);
    expect(s.getState().calculationError).toBe("required");
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it("shows the error when applied URL values are invalid, without a toast", () => {
    window.history.replaceState({}, "", "/?n=0&mode=b");
    const s = failing();
    s.getState().hydrateFromUrl();
    expect(s.getState().calculationError).toBe("required");
  });

  it("keeps defaults on a corrupt z", () => {
    window.history.replaceState({}, "", "/?z=%%%not-valid");
    const s = make();
    s.getState().hydrateFromUrl();
    expect(s.getState().values).toEqual({ mode: "a", n: 2 });
  });

  it("writes ?z= after the debounce on setValue", () => {
    vi.useFakeTimers();
    try {
      const s = make();
      s.getState().setValue("n", 9);
      expect(window.location.search).toBe("");
      vi.advanceTimersByTime(200);
      const z = new URLSearchParams(window.location.search).get("z");
      expect(JSON.parse(decompressFromEncodedURIComponent(z as string))).toEqual({
        mode: "a",
        n: 9,
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
