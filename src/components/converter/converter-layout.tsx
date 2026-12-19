import { useTranslations } from "next-intl";
import { CalculatorErrorBoundary } from "@/components/error-boundary/calculator-error-boundary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Category } from "@/lib/registry/categories";
import { Breadcrumbs } from "./breadcrumbs";

interface ConverterLayoutProps {
  title: string;
  description: string;
  category: Category;
  categoryName?: string; // Translated category name (preferred over category.name)
  children: React.ReactNode;
  infoContent?: React.ReactNode;
}

export function ConverterLayout({
  title,
  description,
  category,
  categoryName,
  children,
  infoContent,
}: ConverterLayoutProps) {
  const t = useTranslations("common");
  return (
    <div className="container max-w-4xl px-3.5 py-4 md:py-8">
      <Breadcrumbs category={category} current={title} categoryName={categoryName} />

      <div className="space-y-1 mb-4 md:mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <Card className="mb-4 md:mb-6">
        <CardContent className="p-3 md:p-6">
          <CalculatorErrorBoundary>{children}</CalculatorErrorBoundary>
        </CardContent>
      </Card>

      {infoContent && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("about", { title })}</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none">
            {infoContent}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
