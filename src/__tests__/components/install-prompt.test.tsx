// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InstallPrompt } from "@/components/ui/install-prompt";
import de from "@/messages/de.json";
import fr from "@/messages/fr.json";
import it_ from "@/messages/it.json";

function renderIOS(locale: string, messages: object) {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue("iPhone");
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <InstallPrompt />
    </NextIntlClientProvider>
  );
}

describe("InstallPrompt (iOS) i18n", () => {
  it("fr — Apple wording « Sur l’écran d’accueil »", async () => {
    renderIOS("fr", fr);
    expect(await screen.findByText("Installer Converty")).toBeTruthy();
    expect(document.body.textContent).toContain("« Sur l’écran d’accueil »");
  });
  it("de — Apple wording „Zu Home-Bildschirm hinzufügen“", async () => {
    renderIOS("de", de);
    expect(await screen.findByText("Converty installieren")).toBeTruthy();
    expect(document.body.textContent).toContain("„Zu Home-Bildschirm hinzufügen“");
  });
  it("it — Apple wording “Aggiungi alla schermata Home”", async () => {
    renderIOS("it", it_);
    expect(await screen.findByText("Installa Converty")).toBeTruthy();
    expect(document.body.textContent).toContain("“Aggiungi alla schermata Home”");
  });
});

describe("InstallPrompt banner", () => {
  beforeEach(() => localStorage.clear());

  it("is not fixed over content", async () => {
    renderIOS("fr", fr);
    await screen.findByText("Installer Converty");
    expect(document.querySelector(".fixed")).toBeNull();
  });
  it("dismissal is remembered", async () => {
    const { unmount } = renderIOS("fr", fr);
    fireEvent.click(await screen.findByLabelText("Fermer"));
    expect(screen.queryByText("Installer Converty")).toBeNull();
    expect(localStorage.getItem("converty-install-dismissed")).toBe("1");
    unmount();
    const { container } = renderIOS("fr", fr);
    await new Promise((r) => setTimeout(r, 0));
    expect(container.innerHTML).toBe("");
  });
  it("renders and dismisses when localStorage throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    renderIOS("fr", fr);
    fireEvent.click(await screen.findByLabelText("Fermer"));
    expect(screen.queryByText("Installer Converty")).toBeNull();
    vi.restoreAllMocks();
  });
});
