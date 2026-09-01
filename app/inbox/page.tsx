import Link from "next/link";
import { countInbox, listInbox } from "@/lib/reels";
import { guessFromText } from "@/lib/guess";
import { ReelEmbed } from "@/components/reel-embed";
import { InboxForm } from "@/components/inbox-form";
import { DeleteButton } from "@/components/delete-button";
import { discardReelAction, postponeReelAction } from "@/app/actions";

export const metadata = { title: "Разбор" };
export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const [queue, total] = await Promise.all([listInbox(1), countInbox()]);
  const reel = queue[0];

  if (!reel) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <p className="text-lg font-semibold">Разбирать нечего</p>
        <p className="max-w-xs text-sm text-muted">
          Всё импортированное разложено по картам. Можно закинуть ещё подборку.
        </p>
        <Link
          href="/import"
          className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-background"
        >
          Импортировать ссылки
        </Link>
      </div>
    );
  }

  // Подсказки считаем на лету из сохранённой подписи — хранить их незачем.
  const guess = guessFromText(reel.caption);
  const hasGuess = Boolean(guess.map || guess.side || guess.types.length > 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold tracking-tight">Разбор</h1>
        <span className="text-sm text-muted">осталось {total}</span>
      </div>

      <ReelEmbed url={reel.url} />

      {reel.caption && (
        <details className="rounded-xl border border-border bg-surface px-3 py-2">
          <summary className="cursor-pointer text-xs text-muted">Подпись под роликом</summary>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">{reel.caption}</p>
        </details>
      )}

      {hasGuess && (
        <p className="text-xs text-muted">
          Точками <span className="text-accent">•</span> отмечено то, что удалось угадать по
          подписи — проверь, прежде чем сохранять.
        </p>
      )}

      <InboxForm reelId={reel.id} defaultTitle={reel.title} guess={guess} />

      <div className="flex items-center justify-between border-t border-border pt-3">
        <form action={postponeReelAction}>
          <input type="hidden" name="id" value={reel.id} />
          <button
            type="submit"
            className="rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:text-foreground"
          >
            отложить на потом
          </button>
        </form>
        <form action={discardReelAction}>
          <input type="hidden" name="id" value={reel.id} />
          <DeleteButton confirmText="Выкинуть этот ролик из разбора?" />
        </form>
      </div>
    </div>
  );
}
