"use client";

import { ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";

export function SwapButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("common");
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("swapUnits")}
      className="flex h-11 w-11 items-center justify-center rounded-lg border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowUpDown className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
