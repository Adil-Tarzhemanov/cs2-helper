import Link from "next/link";
import { MAPS, REEL_TYPES } from "@/lib/domain";
import { listReels } from "@/lib/reels";
import { ReelCard } from "@/components/reel-card";
import { EmptyState, FilterChips } from "@/components/filter-chips";

export const metadata = { title: "Видео" };

type Search = { map?: string; side?: string; type?: string; q?: string };

export default async function ReelsPage({ searchParams }: PageProps<"/reels">) {
  const search = ((await searchParams) ?? {}) as Search;
  const map = search.map ?? "";
  const side = search.side === "t" || search.side === "ct" ? search.side : "all";
  const type = search.type ?? "";
  const q = search.q?.trim() ?? "";

  const reels = await listReels({ map: map || undefined, side, type: type || undefined, q: q || undefined });

  const hrefFor = (patch: Partial<Search>) => {
    const next = { map, side, type, q, ...patch };
    const query = new URLSearchParams();
    if (next.map) query.set("map", next.map);
    if (next.side && next.side !== "all") query.set("side", next.side);
    if (next.type) query.set("type", next.type);
    if (next.q) query.set("q", next.q);
    const suffix = query.toString();
    return `/reels${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Видео</h1>
        <Link href="/add" className="text-sm text-accent">
          + добавить
        </Link>
      </div>

      <form action="/reels" className="flex gap-2">
        {map && <input type="hidden" name="map" value={map} />}
        {side !== "all" && <input type="hidden" name="side" value={side} />}
        {type && <input type="hidden" name="type" value={type} />}
        <input
          name="q"
          defaultValue={q}
          placeholder="поиск: окно, палас, коннектор…"
          className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-muted/60 focus:border-accent"
        />
        <button
          type="submit"
          className="rounded-xl border border-border bg-surface px-4 text-sm text-muted transition-colors hover:text-foreground"
        >
          Найти
        </button>
      </form>

      <FilterChips
        active={map}
        options={[
          { value: "", label: "Все карты" },
          ...MAPS.map((item) => ({ value: item.slug, label: item.name })),
        ]}
        hrefFor={(value) => hrefFor({ map: value })}
      />

      <FilterChips
        active={side}
        options={[
          { value: "all", label: "T и CT" },
          { value: "t", label: "T" },
          { value: "ct", label: "CT" },
        ]}
        hrefFor={(value) => hrefFor({ side: value })}
      />

      <FilterChips
        active={type}
        options={[
          { value: "", label: "Все типы" },
          ...REEL_TYPES.map((item) => ({ value: item.slug, label: item.label })),
        ]}
        hrefFor={(value) => hrefFor({ type: value })}
      />

      {reels.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {reels.map((reel) => (
            <ReelCard key={reel.id} reel={reel} showMap />
          ))}
        </ul>
      ) : (
        <EmptyState title="Ничего не нашлось" hint="Попробуй сбросить фильтры" />
      )}
    </div>
  );
}
