import { reelTypeLabel, roundTypeLabel, sideLabel } from "@/lib/domain";

export function SideBadge({ side }: { side: string }) {
  if (side === "both") {
    return (
      <span className="rounded px-1.5 py-0.5 text-[11px] font-bold text-muted ring-1 ring-border">
        T/CT
      </span>
    );
  }
  const isT = side === "t";
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
        isT ? "bg-side-t/15 text-side-t" : "bg-side-ct/15 text-side-ct"
      }`}
    >
      {sideLabel(side)}
    </span>
  );
}

export function TypeBadge({ type }: { type: string }) {
  return (
    <span className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-muted">
      {reelTypeLabel(type)}
    </span>
  );
}

/** У ролика типов несколько — показываем все, по бейджу на каждый. */
export function TypeBadges({ types }: { types: readonly string[] }) {
  return (
    <>
      {types.map((type) => (
        <TypeBadge key={type} type={type} />
      ))}
    </>
  );
}

export function RoundBadge({ roundType }: { roundType: string }) {
  return (
    <span className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-muted">
      {roundTypeLabel(roundType)}
    </span>
  );
}
