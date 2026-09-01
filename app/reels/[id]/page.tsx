import Link from "next/link";
import { notFound } from "next/navigation";
import { getReel } from "@/lib/reels";
import { findMap, reelTypeLabel } from "@/lib/domain";
import { ReelEmbed } from "@/components/reel-embed";
import { SideBadge, TypeBadges } from "@/components/badges";
import { FavoriteButton } from "@/components/favorites";
import { deleteReelAction } from "@/app/actions";
import { DeleteButton } from "@/components/delete-button";

export async function generateMetadata({ params }: PageProps<"/reels/[id]">) {
  const { id } = await params;
  const reel = await getReel(id);
  return { title: reel?.title ?? "Видео" };
}

export default async function ReelPage({ params }: PageProps<"/reels/[id]">) {
  const { id } = await params;
  const reel = await getReel(id);
  if (!reel) notFound();

  const mapInfo = findMap(reel.map);

  return (
    <article className="flex flex-col gap-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold leading-tight">{reel.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Link
              href={`/m/${reel.map}`}
              className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-muted hover:text-foreground"
            >
              {mapInfo?.name ?? reel.map}
            </Link>
            <SideBadge side={reel.side} />
            <TypeBadges types={reel.types} />
          </div>
        </div>
        <FavoriteButton kind="reel" id={reel.id} className="mt-0.5" />
      </div>

      {reel.spot && (
        <p className="rounded-xl border border-border bg-surface px-3 py-2 text-sm">
          <span className="text-muted">Точка: </span>
          {reel.spot}
        </p>
      )}

      <ReelEmbed url={reel.url} />

      {reel.notes && (
        <p className="whitespace-pre-wrap rounded-xl border border-border bg-surface px-3 py-2 text-sm leading-relaxed">
          {reel.notes}
        </p>
      )}

      <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
        <span>
          добавил {reel.author} ·{" "}
          {new Date(reel.createdAt).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "short",
          })}
        </span>
        <div className="flex items-center gap-1">
          <Link
            href={`/reels/${reel.id}/edit`}
            className="rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:text-foreground"
          >
            править
          </Link>
          <form action={deleteReelAction}>
            <input type="hidden" name="id" value={reel.id} />
            <input type="hidden" name="map" value={reel.map} />
            <DeleteButton confirmText={`Удалить «${reel.title}»?`} />
          </form>
        </div>
      </div>

      {reel.types.length > 0 && (
        <p className="flex flex-wrap gap-x-1 text-xs text-muted/70">
          <span>Ищешь похожее?</span>
          {reel.types.map((type) => (
            <Link
              key={type}
              href={`/m/${reel.map}?side=${reel.side === "both" ? "all" : reel.side}&type=${type}`}
              className="text-accent"
            >
              все «{reelTypeLabel(type)}» на {mapInfo?.name}
            </Link>
          ))}
        </p>
      )}
    </article>
  );
}
