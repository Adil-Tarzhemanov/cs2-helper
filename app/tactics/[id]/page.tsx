import Link from "next/link";
import { notFound } from "next/navigation";
import { getTactic } from "@/lib/tactics";
import { getReelsByIds } from "@/lib/reels";
import { findMap } from "@/lib/domain";
import { RoundBadge, SideBadge } from "@/components/badges";
import { FavoriteButton } from "@/components/favorites";
import { DeleteButton } from "@/components/delete-button";
import { deleteTacticAction } from "@/app/actions";

export async function generateMetadata({ params }: PageProps<"/tactics/[id]">) {
  const { id } = await params;
  const tactic = await getTactic(id);
  return { title: tactic?.name ?? "Тактика" };
}

export default async function TacticPage({ params }: PageProps<"/tactics/[id]">) {
  const { id } = await params;
  const tactic = await getTactic(id);
  if (!tactic) notFound();

  const reelIds = tactic.steps.map((step) => step.reelId).filter((v): v is string => Boolean(v));
  const reels = await getReelsByIds(reelIds);
  const mapInfo = findMap(tactic.map);

  return (
    <article className="flex flex-col gap-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold leading-tight">{tactic.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Link
              href={`/m/${tactic.map}`}
              className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-muted hover:text-foreground"
            >
              {mapInfo?.name ?? tactic.map}
            </Link>
            <SideBadge side={tactic.side} />
            <RoundBadge roundType={tactic.roundType} />
          </div>
        </div>
        <FavoriteButton kind="tactic" id={tactic.id} className="mt-0.5" />
      </div>

      {tactic.steps.length === 0 && (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          Пока только название.{" "}
          <Link href={`/tactics/${tactic.id}/edit`} className="text-accent">
            Расписать по ролям
          </Link>
        </p>
      )}

      <ol className="flex flex-col gap-2">
        {tactic.steps.map((step, index) => {
          const reel = step.reelId ? reels.get(step.reelId) : undefined;
          return (
            <li
              key={step.id}
              className="rounded-xl border border-border bg-surface p-3"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-hover text-xs font-bold text-accent">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  {step.role && (
                    <p className="text-sm font-semibold">{step.role}</p>
                  )}
                  <p className="text-sm leading-relaxed text-foreground/90">{step.action}</p>
                  {reel && (
                    <Link
                      href={`/reels/${reel.id}`}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-accent/10 px-2.5 py-1.5 text-xs font-medium text-accent"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3">
                        <path d="M8 5.5v13l11-6.5z" />
                      </svg>
                      {reel.title}
                    </Link>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {tactic.notes && (
        <p className="whitespace-pre-wrap rounded-xl border border-border bg-surface px-3 py-2 text-sm leading-relaxed">
          <span className="text-muted">Если что-то пошло не так: </span>
          {tactic.notes}
        </p>
      )}

      <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
        <span>
          от {tactic.author} ·{" "}
          {new Date(tactic.updatedAt).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "short",
          })}
        </span>
        <div className="flex items-center gap-1">
          <Link
            href={`/tactics/${tactic.id}/edit`}
            className="rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:text-foreground"
          >
            править
          </Link>
          <form action={deleteTacticAction}>
            <input type="hidden" name="id" value={tactic.id} />
            <input type="hidden" name="map" value={tactic.map} />
            <DeleteButton confirmText={`Удалить тактику «${tactic.name}»?`} />
          </form>
        </div>
      </div>
    </article>
  );
}
