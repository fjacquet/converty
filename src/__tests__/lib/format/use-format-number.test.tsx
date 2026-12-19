// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it } from "vitest";
import { UNIT_FAMILIES } from "@/lib/format/readable-unit";
import { useFormatNumber } from "@/lib/format/use-format-number";

function Probe() {
  const f = useFormatNumber();
  return (
    <>
      <span data-testid="value">{f.value(1234.5)}</span>
      <span data-testid="money">{f.money(1234.5)}</span>
      <span data-testid="readable">{f.readable(0.001, "l", UNIT_FAMILIES.volume)}</span>
      <span data-testid="none">{String(f.readable(0.5, "l", UNIT_FAMILIES.volume))}</span>
    </>
  );
}

const ui = (locale: string) => (
  <NextIntlClientProvider locale={locale} messages={{}}>
    <Probe />
  </NextIntlClientProvider>
);

describe("useFormatNumber", () => {
  afterEach(cleanup);

  it("reformats when the locale changes, without remount", () => {
    const { rerender } = render(ui("fr"));
    expect(screen.getByTestId("value").textContent).toBe("1'234,5");
    expect(screen.getByTestId("money").textContent).toBe("1'234.50\u00a0CHF");
    rerender(ui("de"));
    expect(screen.getByTestId("value").textContent).toBe("1'234.5");
  });

  it("readable returns a formatted string or null", () => {
    render(ui("fr"));
    expect(screen.getByTestId("readable").textContent).toBe("1\u00a0ml");
    expect(screen.getByTestId("none").textContent).toBe("null");
  });
});
