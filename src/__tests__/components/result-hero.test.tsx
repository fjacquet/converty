// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ResultHero } from "@/components/converter/result-hero";

describe("ResultHero", () => {
  it("renders value, unit and readable line", () => {
    render(<ResultHero label="Résultat" value="0,001" unit="L" readable="soit 1 ml" />);
    expect(screen.getByText("0,001")).toBeTruthy();
    expect(screen.getByText("L")).toBeTruthy();
    expect(screen.getByText("soit 1 ml")).toBeTruthy();
  });

  it("marks its root for the page sweep", () => {
    const { container } = render(<ResultHero label="x" value="1" />);
    expect((container.firstChild as HTMLElement).hasAttribute("data-result-hero")).toBe(true);
  });

  it("announces changes politely", () => {
    const { container } = render(<ResultHero label="Résultat" value="1" />);
    expect((container.firstChild as HTMLElement).getAttribute("aria-live")).toBe("polite");
  });

  it("status badge carries text, not colour alone", () => {
    render(<ResultHero label="IMC" value="22" status={{ tone: "good", label: "Poids normal" }} />);
    const badge = screen.getByText("Poids normal").parentElement as HTMLElement;
    expect(badge.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
  });

  it("is sticky on mobile only", () => {
    const { container } = render(<ResultHero label="x" value="1" />);
    const cls = (container.firstChild as HTMLElement).className;
    expect(cls).toContain("sticky");
    expect(cls).toContain("md:static");
  });
});
