import Link from "next/link";
import type { Reel } from "@/lib/reels";
import { findMap } from "@/lib/domain";
import { SideBadge, TypeBadges } from "./badges";
import { FavoriteButton } from "./favorites";

export function ReelCard({ reel, showMap = false }: { reel: Reel; showMap?: boolean }) {
  return (
    <li>
      <Link
        href={`/reels/${reel.id}`}
        className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors hover:bg-surface-hover"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-hover text-accent">
          <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{reel.title}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            {showMap && (
              <span className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-muted">
                {findMap(reel.map)?.name ?? reel.map}
              </span>
            )}
            <SideBadge side={reel.side} />
            <TypeBadges types={reel.types} />
            {reel.spot && <span className="truncate text-xs text-muted">{reel.spot}</span>}
          </span>
        </span>

        <FavoriteButton kind="reel" id={reel.id} />
      </Link>
    </li>
  );
}
