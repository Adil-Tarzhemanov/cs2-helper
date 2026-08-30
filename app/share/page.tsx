import Link from "next/link";
import { extractVideoUrls, parseLink } from "@/lib/embed";
import { findReelByUrl } from "@/lib/reels";
import { guessFromText } from "@/lib/guess";
import { ReelEmbed } from "@/components/reel-embed";
import { ShareForm } from "@/components/share-form";

export const metadata = { title: "Из «Поделиться»" };
export const dynamic = "force-dynamic";

type Search = { title?: string; text?: string; url?: string };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function SharePage({ searchParams }: PageProps<"/share">) {
  const search = ((await searchParams) ?? {}) as Search;

  // Приложения кладут ссылку кто куда: инстаграм обычно в text, а не в url.
  const shared = [first(search.url), first(search.text), first(search.title)]
    .filter(Boolean)
    .join("\n");
  const url = extractVideoUrls(shared)[0];

  if (!url) {
    return (
      <div className="flex flex-col gap-4 py-8">
        <h1 className="text-xl font-bold tracking-tight">Ссылки на ролик не нашлось</h1>
        <p className="text-sm text-muted">
          Приложение прислало текст без ссылки на конкретное видео. В инстаграме
          жми «Поделиться» именно на ролике, а не на профиле.
        </p>
        {shared && (
          <pre className="overflow-x-auto rounded-xl border border-border bg-surface p-3 text-xs text-muted">
            {shared.slice(0, 500)}
          </pre>
        )}
        <Link href="/import" className="text-sm text-accent">
          Вставить ссылку руками →
        </Link>
      </div>
    );
  }

  const existing = await findReelByUrl(url);
  if (existing) {
    return (
      <div className="flex flex-col gap-4 py-8">
        <h1 className="text-xl font-bold tracking-tight">Этот ролик уже есть</h1>
        <p className="text-sm text-muted">
          {existing.status === "inbox"
            ? "Он лежит в неразобранном и ждёт карту и тип."
            : `Сохранён как «${existing.title}».`}
        </p>
        <Link
          href={existing.status === "inbox" ? "/inbox" : `/reels/${existing.id}`}
          className="rounded-xl bg-accent px-4 py-3 text-center text-sm font-semibold text-background"
        >
          {existing.status === "inbox" ? "Разобрать" : "Открыть"}
        </Link>
      </div>
    );
  }

  // Некоторые приложения шлют вместе со ссылкой подпись — по ней можно угадать.
  const guess = guessFromText(shared);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Новый ролик</h1>
        <p className="mt-1 truncate text-xs text-muted">{parseLink(url).canonicalUrl}</p>
      </div>

      <ReelEmbed url={url} />

      <ShareForm url={url} defaultTitle="" guess={guess} />
    </div>
  );
}
