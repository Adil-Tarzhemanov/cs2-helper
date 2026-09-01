import Link from "next/link";
import { notFound } from "next/navigation";
import { getReel } from "@/lib/reels";
import { ReelForm } from "@/components/reel-form";

export const metadata = { title: "Правка видео" };

export default async function EditReelPage({ params }: PageProps<"/reels/[id]/edit">) {
  const { id } = await params;
  const reel = await getReel(id);
  if (!reel) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Правим видео</h1>
        <Link href={`/reels/${reel.id}`} className="mt-1 block truncate text-sm text-accent">
          ← {reel.title}
        </Link>
      </div>

      <ReelForm
        initial={{
          id: reel.id,
          url: reel.url,
          title: reel.title,
          map: reel.map,
          // У ролика из инбокса стороны ещё нет — подставляем ту же, что и в добавлении.
          side: reel.side || "t",
          types: reel.types,
          spot: reel.spot,
          notes: reel.notes,
        }}
      />
    </div>
  );
}
