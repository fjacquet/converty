// @vitest-environment jsdom
import { compressToEncodedURIComponent } from "lz-string";
import { afterEach, describe, expect, it } from "vitest";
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
