// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { NumberField } from "@/components/converter/number-field";
import fr from "@/messages/fr.json";

function setup(value = 5, extra: Partial<React.ComponentProps<typeof NumberField>> = {}) {
  const onCommit = vi.fn();
  const ui = (v: number) => (
    <NextIntlClientProvider locale="fr" messages={fr}>
      <NumberField id="n" label="N" value={v} min={0} max={100} onCommit={onCommit} {...extra} />
    </NextIntlClientProvider>
  );
  const r = render(ui(value));
  return {
    onCommit,
    field: screen.getByRole("textbox") as HTMLInputElement,
    rerender: (v: number) => r.rerender(ui(v)),
  };
}

describe("NumberField", () => {
  it("commits Swiss and decimal-comma input", () => {
    const { onCommit, field } = setup(1, { max: 100000 });
    fireEvent.change(field, { target: { value: "10'000" } });
    expect(onCommit).toHaveBeenLastCalledWith(10000);
    fireEvent.change(field, { target: { value: "1,5" } });
    expect(onCommit).toHaveBeenLastCalledWith(1.5);
  });
  it("shows an error and does not commit on empty input", () => {
    const { onCommit, field } = setup();
    fireEvent.change(field, { target: { value: "" } });
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(onCommit).not.toHaveBeenCalled();
  });
  it("rejects max+1 with a range error", () => {
    const { onCommit, field } = setup();
    fireEvent.change(field, { target: { value: "101" } });
    expect(screen.getByRole("alert").textContent).toContain("100");
    expect(onCommit).not.toHaveBeenCalled();
  });
  it("resyncs the text when the value changes externally", () => {
    const { field, rerender } = setup(5);
    rerender(42);
    expect(field.value).toBe("42");
  });
  it("shows an external error when the field has none", () => {
    setup(5, { error: "boom" });
    expect(screen.getByRole("alert").textContent).toBe("boom");
  });
});

describe("NumberField reset and messages", () => {
  it("resets text and error when the parent passes the same value after invalid text", () => {
    const { field, rerender } = setup(1);
    fireEvent.change(field, { target: { value: "abc" } });
    expect(screen.getByRole("alert")).toBeTruthy();
    rerender(1);
    expect(field.value).toBe("1");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("uses positiveNumber only for min 0, otherwise a min-only message", () => {
    const { field } = setup(5, { min: 0, max: undefined });
    fireEvent.change(field, { target: { value: "-1" } });
    expect(screen.getByRole("alert").textContent).toBe(fr.common.validation.positiveNumber);
  });
  it("uses a min-only message for a non-zero min and max-only for max", () => {
    const { field } = setup(5, { min: 3, max: undefined });
    fireEvent.change(field, { target: { value: "1" } });
    expect(screen.getByRole("alert").textContent).toBe("Minimum 3");
  });
  it("uses a max-only message", () => {
    const { field } = setup(5, { min: undefined, max: 10 });
    fireEvent.change(field, { target: { value: "11" } });
    expect(screen.getByRole("alert").textContent).toBe("Maximum 10");
  });
});
