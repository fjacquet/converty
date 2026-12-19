"use client";

import { Download, Share, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "./button";

/**
 * BeforeInstallPrompt Event Interface
 *
 * Chrome/Edge specific event for PWA installation prompt.
 * Not supported on iOS Safari (requires manual Add to Home Screen).
 */
interface BeforeInstallPromptEvent extends Event {
  /**
   * Shows the install prompt to the user
   */
  prompt: () => Promise<void>;
  /**
   * Promise that resolves when user accepts or dismisses the prompt
   */
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Install Prompt Component
 *
 * Cross-platform PWA installation UI with automatic platform detection:
 * - Android/Desktop Chrome: Shows install button using beforeinstallprompt event
 * - iOS Safari: Shows manual installation instructions (no programmatic API)
 * - Already installed: Hides completely
 *
 * Why platform detection:
 * - iOS doesn't support beforeinstallprompt - must show manual instructions
 * - Android/Desktop Chrome can programmatically trigger install prompt
 * - Standalone mode detection prevents showing prompt to already-installed users
 *
 * Why progressive enhancement:
 * - Gracefully handles all scenarios without breaking
 * - Never shows broken/confusing UI
 * - Respects user's install state
 *
 * @example
 * ```tsx
 * // Add to layout (already integrated via SWRegistration component)
 * export default function Layout({ children }) {
 *   return (
 *     <>
 *       <InstallPrompt />
 *       {children}
 *     </>
 *   );
 * }
 * ```
 */
const DISMISS_KEY = "converty-install-dismissed";

export function InstallPrompt() {
  const t = useTranslations("pwa.install");
  const tCommon = useTranslations("common");
  // Chrome/Edge install prompt event (null on iOS)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  // iOS device detection
  const [isIOS, setIsIOS] = useState(false);
  // Already installed (standalone mode) detection
  const [isStandalone, setIsStandalone] = useState(false);
  // Remembered dismissal (read after mount: localStorage is client-only)
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Detect iOS devices
    const userAgent = window.navigator.userAgent;
    const iOS = /iPad|iPhone|iPod/.test(userAgent);
    setIsIOS(iOS);

    // Detect if already installed (running in standalone mode)
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    setIsStandalone(standalone);
    try {
      setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      // Storage blocked (privacy mode): treat as not dismissed.
    }

    // Listen for Chrome/Edge install prompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent default mini-infobar on mobile
      e.preventDefault();
      // Save event for later use
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  /**
   * Handle install button click (Chrome/Edge only)
   */
  const handleInstallClick = async () => {
    if (!installPrompt) return;

    // Show install prompt
    await installPrompt.prompt();

    // Wait for user response
    const { outcome } = await installPrompt.userChoice;

    // If accepted, hide button (user will be in standalone mode)
    if (outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  // Don't show anything if already installed or dismissed
  if (isStandalone || dismissed) {
    return null;
  }

  const showIOS = isIOS && !installPrompt;
  if (!showIOS && !installPrompt) {
    return null;
  }

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Storage blocked: dismiss for this page view only.
    }
    setDismissed(true);
  };

  return (
    <aside className="container max-w-4xl px-3.5 pt-3">
      <div className="flex items-center gap-3 rounded-lg bg-primary/10 p-3">
        {showIOS ? (
          <>
            <Share className="h-5 w-5 flex-shrink-0 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">{t("title")}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.rich("iosHint", { icon: () => <Share className="inline h-3 w-3" /> })}
              </p>
            </div>
          </>
        ) : (
          <Button onClick={handleInstallClick} className="flex-1 justify-start">
            <Download className="mr-2 h-5 w-5" />
            {t("title")}
          </Button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label={tCommon("close")}
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </aside>
  );
}
