import { isMapSlug, isSide } from "@/lib/domain";
import { listReels } from "@/lib/reels";
import { TacticForm } from "@/components/tactic-form";

export const metadata = { title: "Новая тактика" };

type Search = { map?: string; side?: string };

export default async function NewTacticPage({ searchParams }: PageProps<"/tactics/new">) {
  const search = ((await searchParams) ?? {}) as Search;
  const reels = await listReels({ limit: 300 });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Новая тактика</h1>
        <p className="mt-1 text-sm text-muted">
          Кто что делает по порядку. К шагу можно привязать раскладку из видео.
        </p>
      </div>
      <TacticForm
        reels={reels}
        initial={{
          name: "",
          map: search.map && isMapSlug(search.map) ? search.map : "",
          side: search.side && isSide(search.side) ? search.side : "t",
          roundType: "default",
          notes: "",
          steps: [],
        }}
      />
    </div>
  );
}
