// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { create } from "zustand";
import { createUrlSyncMiddleware, withoutUrlSync } from "@/lib/middleware/url-sync";

describe("withoutUrlSync", () => {
  it("stays suppressed in a nested call and re-enables after the outer one", () => {
    vi.useFakeTimers();
    const replace = vi.spyOn(window.history, "replaceState");
    const useStore = create<{ n: number; set: (n: number) => void }>()(
      createUrlSyncMiddleware<{ n: number; set: (n: number) => void }>({ debounceMs: 10 })(
        (set) => ({ n: 0, set: (n) => set({ n }) })
      )
    );
    withoutUrlSync(() => {
      withoutUrlSync(() => useStore.getState().set(1));
      useStore.getState().set(2); // outer still active
    });
    vi.advanceTimersByTime(50);
    expect(replace).not.toHaveBeenCalled();
    useStore.getState().set(3);
    vi.advanceTimersByTime(50);
    expect(replace).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
