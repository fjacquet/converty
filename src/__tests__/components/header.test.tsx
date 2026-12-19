// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { Header } from "@/components/layout/header";
import { categories } from "@/lib/registry/categories";
import fr from "@/messages/fr.json";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn() }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next-themes", () => ({ useTheme: () => ({ theme: "light", setTheme: vi.fn() }) }));

function setup() {
  return render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <Header />
    </NextIntlClientProvider>
  );
}

describe("Header", () => {
  it("shows one menu button and the search trigger at all widths", () => {
    setup();
    expect(screen.getAllByRole("button", { name: "Menu" })).toHaveLength(1);
    const search = screen.getByText("Rechercher des calculatrices...").closest("button");
    expect(search).toBeTruthy();
    expect(search?.className).not.toMatch(/(^|\s)(hidden|sm:block)(\s|$)/);
  });

  it("language and theme live inside the menu", () => {
    setup();
    expect(screen.queryByLabelText("Choisir la langue")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByLabelText("Choisir la langue")).toBeTruthy();
    expect(screen.getByText("Thème")).toBeTruthy();
    expect(screen.getByRole("button", { name: /theme/i })).toBeTruthy();
    const links = screen.getAllByRole("link").filter((a) => a.getAttribute("href") !== "/");
    expect(links.length).toBe(categories.length + 1); // + "All tools"
  });

  it("bar uses header tokens", () => {
    const { container } = setup();
    expect(container.querySelector("header")?.className).toContain("bg-header");
  });
});
