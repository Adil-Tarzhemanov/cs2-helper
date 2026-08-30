import { db, newId } from "./db";
import type { MapSlug, RoundType, Side } from "./domain";

export type TacticStep = {
  id: string;
  position: number;
  role: string;
  action: string;
  reelId: string | null;
};

export type Tactic = {
  id: string;
  name: string;
  map: MapSlug;
  side: Side;
  roundType: RoundType;
  notes: string;
  author: string;
  createdAt: number;
  updatedAt: number;
  steps: TacticStep[];
};

type Row = Record<string, unknown>;

function toTactic(row: Row, steps: TacticStep[] = []): Tactic {
  return {
    id: String(row.id),
    name: String(row.name),
    map: String(row.map) as MapSlug,
    side: String(row.side) as Side,
    roundType: String(row.round_type) as RoundType,
    notes: String(row.notes ?? ""),
    author: String(row.author),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    steps,
  };
}

function toStep(row: Row): TacticStep {
  return {
    id: String(row.id),
    position: Number(row.position),
    role: String(row.role),
    action: String(row.action),
    reelId: row.reel_id === null || row.reel_id === undefined ? null : String(row.reel_id),
  };
}

export type TacticFilter = {
  map?: string;
  side?: string;
  roundType?: string;
  limit?: number;
};

/** Список без шагов — для карточек и лент. */
export async function listTactics(filter: TacticFilter = {}): Promise<Tactic[]> {
  const client = await db();
  const where: string[] = [];
  const args: unknown[] = [];

  if (filter.map) {
    where.push("map = ?");
    args.push(filter.map);
  }
  if (filter.side && filter.side !== "all") {
    where.push("(side = ? OR side = 'both')");
    args.push(filter.side);
  }
  if (filter.roundType) {
    where.push("round_type = ?");
    args.push(filter.roundType);
  }

  const sql = `SELECT * FROM tactics ${
    where.length ? `WHERE ${where.join(" AND ")}` : ""
  } ORDER BY updated_at DESC LIMIT ?`;
  args.push(filter.limit ?? 100);

  const result = await client.execute({ sql, args: args as never[] });
  return result.rows.map((row) => toTactic(row as Row));
}

export async function getTactic(id: string): Promise<Tactic | null> {
  const client = await db();
  const [tacticResult, stepsResult] = await Promise.all([
    client.execute({ sql: "SELECT * FROM tactics WHERE id = ?", args: [id] }),
    client.execute({
      sql: "SELECT * FROM tactic_steps WHERE tactic_id = ? ORDER BY position ASC",
      args: [id],
    }),
  ]);
  const row = tacticResult.rows[0];
  if (!row) return null;
  return toTactic(row as Row, stepsResult.rows.map((r) => toStep(r as Row)));
}

export async function countTacticsByMap(): Promise<Record<string, number>> {
  const client = await db();
  const result = await client.execute("SELECT map, COUNT(*) AS n FROM tactics GROUP BY map");
  const counts: Record<string, number> = {};
  for (const row of result.rows) {
    counts[String((row as Row).map)] = Number((row as Row).n);
  }
  return counts;
}

export type TacticInput = {
  name: string;
  map: MapSlug;
  side: Side;
  roundType: RoundType;
  notes: string;
  author: string;
  steps: { role: string; action: string; reelId: string | null }[];
};

export async function createTactic(input: TacticInput): Promise<string> {
  const client = await db();
  const id = newId();
  const now = Date.now();
  await client.execute({
    sql: `INSERT INTO tactics (id, name, map, side, round_type, notes, author, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, input.name, input.map, input.side, input.roundType, input.notes, input.author, now, now],
  });
  await insertSteps(id, input.steps);
  return id;
}

export async function updateTactic(id: string, input: TacticInput): Promise<void> {
  const client = await db();
  await client.execute({
    sql: `UPDATE tactics SET name = ?, map = ?, side = ?, round_type = ?, notes = ?, updated_at = ?
          WHERE id = ?`,
    args: [input.name, input.map, input.side, input.roundType, input.notes, Date.now(), id],
  });
  // Шаги переписываем целиком: их единицы, а diff по позициям только усложнил бы код.
  await client.execute({ sql: "DELETE FROM tactic_steps WHERE tactic_id = ?", args: [id] });
  await insertSteps(id, input.steps);
}

async function insertSteps(tacticId: string, steps: TacticInput["steps"]) {
  if (steps.length === 0) return;
  const client = await db();
  await client.batch(
    steps.map((step, index) => ({
      sql: `INSERT INTO tactic_steps (id, tactic_id, position, role, action, reel_id)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [newId(), tacticId, index, step.role, step.action, step.reelId],
    })),
    "write",
  );
}

export async function deleteTactic(id: string): Promise<void> {
  const client = await db();
  await client.execute({ sql: "DELETE FROM tactic_steps WHERE tactic_id = ?", args: [id] });
  await client.execute({ sql: "DELETE FROM tactics WHERE id = ?", args: [id] });
}
