import { db, newId } from "./db";
import { parseLink, type Provider } from "./embed";
import { fetchDescription } from "./guess";
import { parseReelTypes, serializeReelTypes } from "./domain";
import type { MapSlug, ReelType, Side } from "./domain";

/** Импортированные, но ещё не разобранные ролики лежат в inbox. */
export type ReelStatus = "inbox" | "ready";

export type Reel = {
  id: string;
  url: string;
  provider: Provider;
  title: string;
  /** У ролика из инбокса карта, сторона и типы ещё не проставлены. */
  map: MapSlug | "";
  side: Side | "";
  /** Типов может быть несколько: ролик бывает сразу и про смоки, и про флешки. */
  types: ReelType[];
  spot: string;
  notes: string;
  caption: string;
  status: ReelStatus;
  author: string;
  createdAt: number;
};

type Row = Record<string, unknown>;

function toReel(row: Row): Reel {
  return {
    id: String(row.id),
    url: String(row.url),
    provider: String(row.provider) as Provider,
    title: String(row.title),
    map: String(row.map) as MapSlug | "",
    side: String(row.side) as Side | "",
    types: parseReelTypes(String(row.type ?? "")),
    spot: String(row.spot ?? ""),
    notes: String(row.notes ?? ""),
    caption: String(row.caption ?? ""),
    status: String(row.status ?? "ready") as ReelStatus,
    author: String(row.author),
    createdAt: Number(row.created_at),
  };
}

export type ReelFilter = {
  map?: string;
  side?: string;
  type?: string;
  q?: string;
  limit?: number;
};

export async function listReels(filter: ReelFilter = {}): Promise<Reel[]> {
  const client = await db();
  // Неразобранное не должно попадать в ленты и фильтры — у него ещё нет карты.
  const where: string[] = ["status = 'ready'"];
  const args: unknown[] = [];

  if (filter.map) {
    where.push("map = ?");
    args.push(filter.map);
  }
  if (filter.side && filter.side !== "all") {
    // Видео, помеченное «обе стороны», должно находиться и в T, и в CT.
    where.push("(side = ? OR side = 'both')");
    args.push(filter.side);
  }
  if (filter.type) {
    // Типы лежат строкой-списком, поэтому ищем по обрамлённому запятыми виду:
    // иначе «smoke» нашёлся бы и внутри «inst-smoke».
    where.push("(',' || type || ',') LIKE ?");
    args.push(`%,${filter.type},%`);
  }
  if (filter.q) {
    where.push("(lower(title) LIKE ? OR lower(spot) LIKE ? OR lower(notes) LIKE ?)");
    const like = `%${filter.q.toLowerCase()}%`;
    args.push(like, like, like);
  }

  const sql = `SELECT * FROM reels WHERE ${where.join(" AND ")} ORDER BY created_at DESC LIMIT ?`;
  args.push(filter.limit ?? 200);

  const result = await client.execute({ sql, args: args as never[] });
  return result.rows.map((row) => toReel(row as Row));
}

export async function getReel(id: string): Promise<Reel | null> {
  const client = await db();
  const result = await client.execute({
    sql: "SELECT * FROM reels WHERE id = ?",
    args: [id],
  });
  const row = result.rows[0];
  return row ? toReel(row as Row) : null;
}

export async function getReelsByIds(ids: string[]): Promise<Map<string, Reel>> {
  if (ids.length === 0) return new Map();
  const client = await db();
  const placeholders = ids.map(() => "?").join(", ");
  const result = await client.execute({
    sql: `SELECT * FROM reels WHERE id IN (${placeholders})`,
    args: ids,
  });
  return new Map(result.rows.map((row) => {
    const reel = toReel(row as Row);
    return [reel.id, reel];
  }));
}

export type NewReel = {
  url: string;
  title: string;
  map: MapSlug;
  side: Side;
  types: ReelType[];
  spot: string;
  notes: string;
  author: string;
};

export async function createReel(input: NewReel): Promise<string> {
  const client = await db();
  const { provider, canonicalUrl } = parseLink(input.url);
  const id = newId();
  await client.execute({
    sql: `INSERT INTO reels (id, url, provider, title, map, side, type, spot, notes, author, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      canonicalUrl,
      provider,
      input.title,
      input.map,
      input.side,
      serializeReelTypes(input.types),
      input.spot,
      input.notes,
      input.author,
      Date.now(),
    ],
  });
  return id;
}

export type EditReel = {
  url: string;
  title: string;
  map: MapSlug;
  side: Side;
  types: ReelType[];
  spot: string;
  notes: string;
};

/**
 * Правка уже сохранённого ролика. Ссылку тоже можно поменять — вместе с ней
 * пересчитываем провайдера, иначе встроенный плеер остался бы от старой
 * площадки. Автора не трогаем: это тот, кто ролик принёс, а правит кто угодно.
 * Статус ставим ready: карта, сторона и типы в форме обязательны, так что
 * править можно и застрявший в инбоксе ролик — правка его же и разберёт.
 */
export async function updateReel(id: string, input: EditReel): Promise<void> {
  const client = await db();
  const { provider, canonicalUrl } = parseLink(input.url);
  await client.execute({
    sql: `UPDATE reels
          SET url = ?, provider = ?, title = ?, map = ?, side = ?, type = ?, spot = ?, notes = ?,
              status = 'ready'
          WHERE id = ?`,
    args: [
      canonicalUrl,
      provider,
      input.title,
      input.map,
      input.side,
      serializeReelTypes(input.types),
      input.spot,
      input.notes,
      id,
    ],
  });
}

export async function deleteReel(id: string): Promise<void> {
  const client = await db();
  await client.execute({ sql: "DELETE FROM reels WHERE id = ?", args: [id] });
  await client.execute({
    sql: "UPDATE tactic_steps SET reel_id = NULL WHERE reel_id = ?",
    args: [id],
  });
}

/** Сколько видео на каждой карте — для плиток на главной. */
export async function countReelsByMap(): Promise<Record<string, number>> {
  const client = await db();
  const result = await client.execute(
    "SELECT map, COUNT(*) AS n FROM reels WHERE status = 'ready' GROUP BY map",
  );
  const counts: Record<string, number> = {};
  for (const row of result.rows) {
    counts[String((row as Row).map)] = Number((row as Row).n);
  }
  return counts;
}

export type TypeCounts = { total: number; byType: Record<string, number> };

/**
 * Сколько видео каждого типа на карте — чтобы не показывать пустые категории.
 * Считаем в JS: ролик с несколькими типами должен попасть в каждую категорию,
 * а GROUP BY по строке-списку сложил бы «smoke,flash» в отдельную корзину.
 */
export async function countReelTypes(map: string, side: string): Promise<TypeCounts> {
  const client = await db();
  const args: unknown[] = [map];
  let sideClause = "";
  if (side !== "all") {
    sideClause = " AND (side = ? OR side = 'both')";
    args.push(side);
  }
  const result = await client.execute({
    sql: `SELECT type FROM reels WHERE status = 'ready' AND map = ?${sideClause}`,
    args: args as never[],
  });
  const byType: Record<string, number> = {};
  for (const row of result.rows) {
    for (const type of parseReelTypes(String((row as Row).type ?? ""))) {
      byType[type] = (byType[type] ?? 0) + 1;
    }
  }
  // Сумма по типам больше числа роликов — у видео их бывает несколько.
  return { total: result.rows.length, byType };
}

export async function listInbox(limit = 200): Promise<Reel[]> {
  const client = await db();
  const result = await client.execute({
    sql: "SELECT * FROM reels WHERE status = 'inbox' ORDER BY created_at ASC LIMIT ?",
    args: [limit],
  });
  return result.rows.map((row) => toReel(row as Row));
}

export async function countInbox(): Promise<number> {
  const client = await db();
  const result = await client.execute("SELECT COUNT(*) AS n FROM reels WHERE status = 'inbox'");
  return Number((result.rows[0] as Row | undefined)?.n ?? 0);
}

/** Первая осмысленная строка подписи — заготовка названия для разбора. */
function titleFromCaption(caption: string): string {
  const line = caption
    .split(/[\n.·|]/)
    .map((part) => part.replace(/#[^\s#]+/g, "").trim())
    .find((part) => part.length > 3);
  return line ? line.slice(0, 70) : "";
}

export type ImportResult = { added: number; skipped: number; captioned: number };

/**
 * Пачка ссылок из выгрузки инстаграма. Раскладывать их по картам сразу нельзя —
 * из ссылки этого не видно, — поэтому всё падает в инбокс на ручной разбор.
 */
export async function importReels(
  urls: string[],
  author: string,
  withCaptions: boolean,
): Promise<ImportResult> {
  const client = await db();

  const seen = new Set<string>();
  const candidates = urls
    .map((url) => parseLink(url))
    .filter((link) => {
      if (seen.has(link.canonicalUrl)) return false;
      seen.add(link.canonicalUrl);
      return true;
    });

  if (candidates.length === 0) return { added: 0, skipped: 0, captioned: 0 };

  const placeholders = candidates.map(() => "?").join(", ");
  const existing = await client.execute({
    sql: `SELECT url FROM reels WHERE url IN (${placeholders})`,
    args: candidates.map((link) => link.canonicalUrl),
  });
  const known = new Set(existing.rows.map((row) => String((row as Row).url)));
  const fresh = candidates.filter((link) => !known.has(link.canonicalUrl));

  const captions = new Map<string, string>();
  if (withCaptions) {
    // Инстаграм подпись обычно не отдаёт. Пробуем несколько раз, и если ни одна
    // не пришла — перестаём его дёргать: иначе импорт подборки на полсотни
    // роликов минутами ждёт ответов, которые всё равно окажутся пустыми.
    let instagramTried = 0;
    let instagramFailed = 0;
    const giveUpOnInstagram = () => instagramFailed >= 3 && instagramTried === instagramFailed;

    const batchSize = 5;
    for (let i = 0; i < fresh.length; i += batchSize) {
      const batch = fresh
        .slice(i, i + batchSize)
        .filter((link) => !(link.provider === "instagram" && giveUpOnInstagram()));
      if (batch.length === 0) continue;

      const results = await Promise.all(batch.map((link) => fetchDescription(link)));
      results.forEach((caption, index) => {
        const link = batch[index];
        if (link.provider === "instagram") {
          instagramTried += 1;
          if (!caption) instagramFailed += 1;
        }
        if (caption) captions.set(link.canonicalUrl, caption);
      });
    }
  }

  const now = Date.now();
  if (fresh.length > 0) {
    await client.batch(
      fresh.map((link, index) => {
        const caption = captions.get(link.canonicalUrl) ?? "";
        return {
          sql: `INSERT OR IGNORE INTO reels
                (id, url, provider, title, map, side, type, spot, notes, caption, status, author, created_at)
                VALUES (?, ?, ?, ?, '', '', '', '', '', ?, 'inbox', ?, ?)`,
          args: [
            newId(),
            link.canonicalUrl,
            link.provider,
            titleFromCaption(caption),
            caption,
            author,
            // Порядок импорта сохраняем — разбирать удобнее в том же порядке.
            now + index,
          ],
        };
      }),
      "write",
    );
  }

  return {
    added: fresh.length,
    skipped: candidates.length - fresh.length,
    captioned: captions.size,
  };
}

export type SortInput = {
  title: string;
  map: MapSlug;
  side: Side;
  types: ReelType[];
  spot: string;
  notes: string;
};

/** Разобрать ролик из инбокса: проставить фасеты и перевести в общую ленту. */
export async function sortReel(id: string, input: SortInput): Promise<void> {
  const client = await db();
  await client.execute({
    sql: `UPDATE reels SET title = ?, map = ?, side = ?, type = ?, spot = ?, notes = ?, status = 'ready'
          WHERE id = ?`,
    args: [
      input.title,
      input.map,
      input.side,
      serializeReelTypes(input.types),
      input.spot,
      input.notes,
      id,
    ],
  });
}

/** Отложенный ролик уезжает в конец очереди: сортировка инбокса по created_at. */
export async function postponeReel(id: string): Promise<void> {
  const client = await db();
  await client.execute({
    sql: "UPDATE reels SET created_at = ? WHERE id = ? AND status = 'inbox'",
    args: [Date.now(), id],
  });
}

/** Уже сохранённый ролик по ссылке — чтобы «Поделиться» не плодило дубли. */
export async function findReelByUrl(url: string): Promise<Reel | null> {
  const client = await db();
  const result = await client.execute({
    sql: "SELECT * FROM reels WHERE url = ? LIMIT 1",
    args: [parseLink(url).canonicalUrl],
  });
  const row = result.rows[0];
  return row ? toReel(row as Row) : null;
}
