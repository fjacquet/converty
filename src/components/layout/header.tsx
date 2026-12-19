"use client";

import { Calculator, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { GlobalSearch } from "@/components/search/global-search";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link } from "@/i18n/navigation";
import { categories } from "@/lib/registry/categories";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

const linkClass =
  "flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground";

export function Header() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("common");
  const tc = useTranslations("nav");
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-header text-header-foreground">
      <div className="container flex h-13 items-center gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Calculator className="h-6 w-6" />
          <span className="hidden font-bold sm:inline">{t("siteName")}</span>
        </Link>

        <div className="flex-1">
          <GlobalSearch />
        </div>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 hover:bg-header-field hover:text-header-foreground"
              aria-label={t("menu")}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="max-h-[80vh] w-72 overflow-y-auto">
            <div className="flex items-center justify-between gap-2 px-2">
              <span className="text-sm">{t("selectLanguage")}</span>
              <LanguageSwitcher />
            </div>
            <div className="flex items-center justify-between gap-2 px-2">
              <span className="text-sm">{t("theme")}</span>
              <ThemeToggle />
            </div>
            <hr className="my-2" />
            <nav className="flex flex-col">
              <Link href="/all" className={linkClass} onClick={close}>
                {t("allTools")}
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/${category.slug}`}
                  className={linkClass}
                  onClick={close}
                >
                  <category.icon className="h-4 w-4" />
                  {tc(`${category.id}.name`)}
                </Link>
              ))}
            </nav>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
