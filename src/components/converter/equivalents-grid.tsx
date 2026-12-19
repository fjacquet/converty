import { cn } from "@/lib/utils";

interface EquivalentsGridProps {
  title: string;
  items: { value: string; unit: string; selected?: boolean }[];
  footnote?: string;
}

export function EquivalentsGrid({ title, items, footnote }: EquivalentsGridProps) {
  return (
    <section className="space-y-2">
      <h2 className="font-semibold">{title}</h2>
      <ul aria-label={title} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {items.map((item) => (
          <li
            key={item.unit}
            aria-current={item.selected ? "true" : undefined}
            className={cn(
              "rounded-lg border p-2.5",
              item.selected && "border-primary bg-primary/10"
            )}
          >
            <div className="text-[17px] font-semibold tabular-nums">{item.value}</div>
            <div className="text-xs text-muted-foreground">{item.unit}</div>
          </li>
        ))}
      </ul>
      {footnote && <p className="text-xs text-muted-foreground">{footnote}</p>}
    </section>
  );
}
