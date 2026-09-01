import Link from "next/link";
import { MAPS } from "@/lib/domain";
import { countInbox, countReelsByMap, listReels } from "@/lib/reels";
import { countTacticsByMap, listTactics } from "@/lib/tactics";
import { ReelCard } from "@/components/reel-card";
import { TacticCard } from "@/components/tactic-card";
import { FavoritesList, type PinnedItem } from "@/components/favorites";
import { findMap, reelTypesLabel, roundTypeLabel, sideLabel } from "@/lib/domain";

// Главная всегда читает свежие данные: прегенерация на билде поймала бы пустую базу.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [reelCounts, tacticCounts, recentReels, recentTactics, inbox] = await Promise.all([
    countReelsByMap(),
    countTacticsByMap(),
    listReels({ limit: 5 }),
    listTactics({ limit: 3 }),
    countInbox(),
  ]);

  // Для избранного клиенту нужен небольшой справочник — берём свежий срез.
  const [allReels, allTactics] = await Promise.all([
    listReels({ limit: 300 }),
    listTactics({ limit: 300 }),
  ]);

  const pinnable: PinnedItem[] = [
    ...allReels.map((reel) => ({
      kind: "reel" as const,
      id: reel.id,
      title: reel.title,
      subtitle: [findMap(reel.map)?.name ?? reel.map, sideLabel(reel.side), reelTypesLabel(reel.types)]
        .filter(Boolean)
        .join(" · "),
    })),
    ...allTactics.map((tactic) => ({
      kind: "tactic" as const,
      id: tactic.id,
      title: tactic.name,
      subtitle: `${findMap(tactic.map)?.name ?? tactic.map} · ${sideLabel(tactic.side)} · ${roundTypeLabel(tactic.roundType)}`,
    })),
  ];

  const isEmpty = allReels.length === 0 && allTactics.length === 0;

  return (
    <div className="flex flex-col gap-6">
      {inbox > 0 && (
        <Link
          href="/inbox"
          className="flex items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3"
        >
          <span>
            <span className="block text-sm font-semibold text-accent">
              Неразобранного: {inbox}
            </span>
            <span className="block text-xs text-muted">
              Импортированные ролики ждут карту и тип
            </span>
          </span>
          <span className="text-accent">→</span>
        </Link>
      )}

      <FavoritesList items={pinnable} />

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">Карты</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {MAPS.map((map) => {
            const reels = reelCounts[map.slug] ?? 0;
            const tactics = tacticCounts[map.slug] ?? 0;
            return (
              <Link
                key={map.slug}
                href={`/m/${map.slug}`}
                className="flex min-h-20 flex-col justify-between rounded-xl border border-border bg-surface p-3 transition-colors hover:border-accent/50 hover:bg-surface-hover"
              >
                <span className="text-base font-semibold">{map.name}</span>
                <span className="text-xs text-muted">
                  {reels === 0 && tactics === 0
                    ? "пусто"
                    : `${reels} видео · ${tactics} такт.`}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {isEmpty ? (
        <section className="rounded-xl border border-dashed border-border p-5 text-center">
          <p className="text-sm">Тут пока пусто.</p>
          <p className="mt-1 text-xs text-muted">
            Кинь первую ссылку на рилс — и она сразу разложится по карте, стороне и типу.
          </p>
          <Link
            href="/add"
            className="mt-4 inline-block rounded-full bg-accent px-4 py-2 text-sm font-semibold text-background"
          >
            Добавить видео
          </Link>
        </section>
      ) : (
        <>
          {recentReels.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted">Недавно добавили</h2>
                <Link href="/reels" className="text-xs text-accent">
                  все видео
                </Link>
              </div>
              <ul className="flex flex-col gap-2">
                {recentReels.map((reel) => (
                  <ReelCard key={reel.id} reel={reel} showMap />
                ))}
              </ul>
            </section>
          )}

          {recentTactics.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted">Свежие тактики</h2>
                <Link href="/tactics" className="text-xs text-accent">
                  все тактики
                </Link>
              </div>
              <ul className="flex flex-col gap-2">
                {recentTactics.map((tactic) => (
                  <TacticCard key={tactic.id} tactic={tactic} showMap />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
