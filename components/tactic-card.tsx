import Link from "next/link";
import type { Tactic } from "@/lib/tactics";
import { findMap } from "@/lib/domain";
import { RoundBadge, SideBadge } from "./badges";
import { FavoriteButton } from "./favorites";

export function TacticCard({ tactic, showMap = false }: { tactic: Tactic; showMap?: boolean }) {
  return (
    <li>
      <Link
        href={`/tactics/${tactic.id}`}
        className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors hover:bg-surface-hover"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-hover text-muted">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-4"
          >
            <path d="M4 6h16M4 12h10M4 18h7" />
          </svg>
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{tactic.name}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            {showMap && (
              <span className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-muted">
                {findMap(tactic.map)?.name ?? tactic.map}
              </span>
            )}
            <SideBadge side={tactic.side} />
            <RoundBadge roundType={tactic.roundType} />
            <span className="text-xs text-muted">от {tactic.author}</span>
          </span>
        </span>

        <FavoriteButton kind="tactic" id={tactic.id} />
      </Link>
    </li>
  );
}
