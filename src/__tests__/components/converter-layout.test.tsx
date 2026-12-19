// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { ConverterLayout } from "@/components/converter/converter-layout";
import { categories } from "@/lib/registry/categories";
import fr from "@/messages/fr.json";

// Breadcrumbs pull next-intl routing (needs the Next runtime); not under test here
vi.mock("@/components/converter/breadcrumbs", () => ({ Breadcrumbs: () => null }));

function renderLayout() {
  return render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <ConverterLayout title="IMC" description="d" category={categories[0]} infoContent={<p>x</p>}>
        <div>calc</div>
      </ConverterLayout>
    </NextIntlClientProvider>
  );
}

describe("ConverterLayout", () => {
  it("about heading is translated", () => {
    renderLayout();
    expect(screen.getByText("À propos : IMC")).toBeTruthy();
    expect(document.body.textContent).not.toContain("About");
  });
  it("uses compact gutters", () => {
    const { container } = renderLayout();
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("px-3.5");
    expect(root.className).toContain("py-4 md:py-8");
  });
});
