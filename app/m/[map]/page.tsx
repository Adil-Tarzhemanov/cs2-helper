import Link from "next/link";
import { notFound } from "next/navigation";
import { REEL_TYPES, findMap, isMapSlug } from "@/lib/domain";
import { countReelTypes, listReels } from "@/lib/reels";
import { listTactics } from "@/lib/tactics";
import { ReelCard } from "@/components/reel-card";
import { TacticCard } from "@/components/tactic-card";
import { EmptyState, FilterChips } from "@/components/filter-chips";

type Search = { side?: string; type?: string };

export async function generateMetadata({ params }: PageProps<"/m/[map]">) {
  const { map } = await params;
  return { title: findMap(map)?.name ?? "Карта" };
}

export default async function MapPage({ params, searchParams }: PageProps<"/m/[map]">) {
  const { map } = await params;
  if (!isMapSlug(map)) notFound();

  const search = ((await searchParams) ?? {}) as Search;
  const side = search.side === "t" || search.side === "ct" ? search.side : "all";
  const type = search.type ?? "";

  const [typeCounts, reels, tactics] = await Promise.all([
    countReelTypes(map, side),
    listReels({ map, side, type: type || undefined }),
    listTactics({ map, side }),
  ]);

  const mapInfo = findMap(map)!;
  const total = Object.values(typeCounts).reduce((sum, n) => sum + n, 0);

  const hrefFor = (nextSide: string, nextType: string) => {
    const query = new URLSearchParams();
    if (nextSide !== "all") query.set("side", nextSide);
    if (nextType) query.set("type", nextType);
    const suffix = query.toString();
    return `/m/${map}${suffix ? `?${suffix}` : ""}`;
  };

  const typeOptions = [
    { value: "", label: "Всё", count: total },
    ...REEL_TYPES.filter((item) => (typeCounts[item.slug] ?? 0) > 0).map((item) => ({
      value: item.slug,
      label: item.label,
      count: typeCounts[item.slug],
    })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{mapInfo.name}</h1>
        <Link href={`/add?map=${map}`} className="text-sm text-accent">
          + видео
        </Link>
      </div>

      <FilterChips
        size="lg"
        active={side}
        options={[
          { value: "all", label: "Все" },
          { value: "t", label: "T · атака" },
          { value: "ct", label: "CT · защита" },
        ]}
        hrefFor={(value) => hrefFor(value, type)}
      />

      {typeOptions.length > 1 && (
        <FilterChips
          active={type}
          options={typeOptions}
          hrefFor={(value) => hrefFor(side, value)}
        />
      )}

      <section>
        {reels.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {reels.map((reel) => (
              <ReelCard key={reel.id} reel={reel} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Тут пока нет видео"
            hint="Сбрось фильтр или добавь первый ролик на эту карту"
          />
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted">
            Тактики {side !== "all" && `за ${side.toUpperCase()}`}
          </h2>
          <Link href={`/tactics/new?map=${map}${side !== "all" ? `&side=${side}` : ""}`} className="text-xs text-accent">
            + тактика
          </Link>
        </div>
        {tactics.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {tactics.map((tactic) => (
              <TacticCard key={tactic.id} tactic={tactic} />
            ))}
          </ul>
        ) : (
          <EmptyState title="Тактик на эту карту ещё нет" />
        )}
      </section>
    </div>
  );
}
