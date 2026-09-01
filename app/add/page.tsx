import Link from "next/link";
import { ReelForm } from "@/components/reel-form";
import { isMapSlug } from "@/lib/domain";

export const metadata = { title: "Добавить видео" };

type Search = { map?: string };

export default async function AddPage({ searchParams }: PageProps<"/add">) {
  const search = ((await searchParams) ?? {}) as Search;
  const defaultMap = search.map && isMapSlug(search.map) ? search.map : "";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Добавить видео</h1>
        <p className="mt-1 text-sm text-muted">
          Ролик остаётся у себя на площадке — мы храним ссылку и подписи к ней.
        </p>
      </div>
      <Link
        href="/import"
        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-hover"
      >
        <span>
          <span className="block text-sm font-medium">Импортировать пачкой</span>
          <span className="block text-xs text-muted">
            Целая подборка из инстаграма — ссылками или файлом выгрузки
          </span>
        </span>
        <span className="text-accent">→</span>
      </Link>

      <ReelForm
        initial={{
          url: "",
          title: "",
          map: defaultMap,
          side: "t",
          types: [],
          spot: "",
          notes: "",
        }}
      />
    </div>
  );
}
