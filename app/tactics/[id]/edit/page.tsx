import { notFound } from "next/navigation";
import { getTactic } from "@/lib/tactics";
import { listReels } from "@/lib/reels";
import { TacticForm } from "@/components/tactic-form";

export const metadata = { title: "Правка тактики" };

export default async function EditTacticPage({ params }: PageProps<"/tactics/[id]/edit">) {
  const { id } = await params;
  const [tactic, reels] = await Promise.all([getTactic(id), listReels({ limit: 300 })]);
  if (!tactic) notFound();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Правим тактику</h1>
      <TacticForm
        reels={reels}
        initial={{
          id: tactic.id,
          name: tactic.name,
          map: tactic.map,
          side: tactic.side,
          roundType: tactic.roundType,
          notes: tactic.notes,
          steps: tactic.steps.map((step) => ({
            role: step.role,
            action: step.action,
            reelId: step.reelId,
          })),
        }}
      />
    </div>
  );
}
