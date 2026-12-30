// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SunPositionCalculator } from "@/app/[locale]/photo/sun-position/sun-position-calculator";
import { todayLocalISO } from "@/lib/utils/format";
import en from "@/messages/en.json";

// The converter barrel pulls next-intl navigation, which cannot resolve next/navigation here.
vi.mock("@/components/converter", () => ({ ResultGrid: () => null }));

const ui = (
  <NextIntlClientProvider locale="en" messages={en}>
    <SunPositionCalculator />
  </NextIntlClientProvider>
);

describe("sun position default date and time", () => {
  afterEach(cleanup);

  it("renders empty fields on the server (no build-time now)", () => {
    const html = renderToString(ui);
    expect(html).not.toContain(todayLocalISO());
  });

  it("fills today and the current time after mount", async () => {
    const { container } = render(ui);
    await act(async () => {});
    expect(container.querySelector<HTMLInputElement>('input[type="date"]')?.value).toBe(
      todayLocalISO()
    );
    expect(container.querySelector<HTMLInputElement>('input[type="time"]')?.value).toMatch(
      /^\d\d:\d\d$/
    );
  });
});
