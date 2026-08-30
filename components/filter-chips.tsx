import Link from "next/link";

export type ChipOption = { value: string; label: string; count?: number };

/**
 * Фильтры — обычные ссылки, а не клиентское состояние: так фильтр попадает
 * в URL и его можно кинуть другу в чат, а страница остаётся серверной.
 */
export function FilterChips({
  options,
  active,
  hrefFor,
  size = "md",
}: {
  options: ChipOption[];
  active: string;
  hrefFor: (value: string) => string;
  size?: "md" | "lg";
}) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((option) => {
        const isActive = option.value === active;
        return (
          <Link
            key={option.value}
            href={hrefFor(option.value)}
            scroll={false}
            className={`shrink-0 rounded-full border transition-colors ${
              size === "lg" ? "px-4 py-2 text-sm" : "px-3 py-1.5 text-[13px]"
            } ${
              isActive
                ? "border-accent bg-accent/15 text-accent"
                : "border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={isActive ? "ml-1.5 opacity-70" : "ml-1.5 opacity-60"}>
                {option.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
      <p className="text-sm text-muted">{title}</p>
      {hint && <p className="mt-1 text-xs text-muted/70">{hint}</p>}
    </div>
  );
}
