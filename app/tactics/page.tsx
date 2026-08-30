import Link from "next/link";
import { MAPS, ROUND_TYPES } from "@/lib/domain";
import { listTactics } from "@/lib/tactics";
import { TacticCard } from "@/components/tactic-card";
import { EmptyState, FilterChips } from "@/components/filter-chips";

export const metadata = { title: "Тактики" };

type Search = { map?: string; side?: string; round?: string };

export default async function TacticsPage({ searchParams }: PageProps<"/tactics">) {
  const search = ((await searchParams) ?? {}) as Search;
  const map = search.map ?? "";
  const side = search.side === "t" || search.side === "ct" ? search.side : "all";
  const round = search.round ?? "";

  const tactics = await listTactics({
    map: map || undefined,
    side,
    roundType: round || undefined,
  });

  const hrefFor = (patch: Partial<Search>) => {
    const next = { map, side, round, ...patch };
    const query = new URLSearchParams();
    if (next.map) query.set("map", next.map);
    if (next.side && next.side !== "all") query.set("side", next.side);
    if (next.round) query.set("round", next.round);
    const suffix = query.toString();
    return `/tactics${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Тактики</h1>
        <Link href="/tactics/new" className="text-sm text-accent">
          + создать
        </Link>
      </div>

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
        active={round}
        options={[
          { value: "", label: "Любой раунд" },
          ...ROUND_TYPES.map((item) => ({ value: item.slug, label: item.label })),
        ]}
        hrefFor={(value) => hrefFor({ round: value })}
      />

      {tactics.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {tactics.map((tactic) => (
            <TacticCard key={tactic.id} tactic={tactic} showMap />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Тактик пока нет"
          hint="Запиши первую — потом посмотришь с телефона прямо в раунде"
        />
      )}
    </div>
  );
}
