// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { ArcGauge, activeZone, type GaugeZone, gaugeAngle } from "@/components/converter/arc-gauge";

const BMI: GaugeZone[] = [
  { from: 15, to: 18.5, tone: "warning", label: "Insuffisance pondérale", range: "< 18,5" },
  { from: 18.5, to: 25, tone: "good", label: "Poids normal", range: "18,5 – 24,9" },
  { from: 25, to: 30, tone: "warning", label: "Surpoids", range: "25 – 29,9" },
  { from: 30, to: 35, tone: "serious", label: "Obésité classe I", range: "30 – 34,9" },
  { from: 35, to: 40, tone: "critical", label: "Obésité classe II et III", range: "≥ 35" },
];

describe("ArcGauge helpers", () => {
  it("gaugeAngle maps the ends", () => {
    expect(gaugeAngle(15, 15, 40)).toBe(Math.PI);
    expect(gaugeAngle(40, 15, 40)).toBe(0);
    expect(gaugeAngle(27.5, 15, 40)).toBeCloseTo(Math.PI / 2);
  });
  it("clamps outside the scale", () => {
    expect(gaugeAngle(12, 15, 40)).toBe(Math.PI);
    expect(gaugeAngle(48, 15, 40)).toBe(0);
    expect(activeZone(12, BMI).label).toBe("Insuffisance pondérale");
    expect(activeZone(48, BMI).label).toBe("Obésité classe II et III");
  });
  it("boundary belongs to the upper zone", () => {
    expect(activeZone(25, BMI).label).toBe("Surpoids");
    expect(activeZone(24.98, BMI).label).toBe("Poids normal");
  });
});

describe("ArcGauge", () => {
  it("has a text equivalent", () => {
    render(
      <NextIntlClientProvider locale="fr" messages={{}}>
        <ArcGauge
          min={15}
          max={40}
          value={22.9}
          valueLabel="22,9"
          zones={BMI}
          title="IMC"
          source="OMS 2000"
        />
      </NextIntlClientProvider>
    );
    const fig = screen.getByRole("img");
    expect(fig.getAttribute("aria-label")).toContain("22,9");
    expect(fig.getAttribute("aria-label")).toContain("Poids normal");
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(5);
    for (const z of BMI) expect(screen.getByText(z.range)).toBeTruthy();
    expect(items.filter((i) => i.getAttribute("aria-current") === "true")).toHaveLength(1);
    expect(items[1].getAttribute("aria-current")).toBe("true");
    expect(screen.getByText("OMS 2000")).toBeTruthy();
  });

  it.each([
    ["de", "18.5"],
    ["it", "18.5"],
    ["fr", "18,5"],
  ])("ticks use the CH formatter in %s", (locale, tick) => {
    const { container } = render(
      <NextIntlClientProvider locale={locale} messages={{}}>
        <ArcGauge
          min={15}
          max={40}
          value={22.9}
          valueLabel="22.9"
          zones={BMI}
          title="BMI"
          source=""
        />
      </NextIntlClientProvider>
    );
    const ticks = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(ticks).toContain(tick);
  });
});
