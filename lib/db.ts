import { createClient, type Client } from "@libsql/client";

/**
 * Локально — файл в ./data, на проде — Turso (тот же libSQL, меняется только URL).
 * Схема создаётся на лету: таблиц мало, отдельная миграционная тулза тут лишняя.
 */
const globalForDb = globalThis as unknown as {
  cs2Db?: Client;
  cs2DbReady?: Promise<void>;
};

function createDbClient(): Client {
  const url = process.env.TURSO_DATABASE_URL;

  if (!url) {
    // На хостинге файловая система только для чтения, и libSQL падает уже при
    // создании клиента — с сообщением, по которому причину не угадать.
    // Поэтому объясняем сами, пока ошибка ещё наша.
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Не задана переменная TURSO_DATABASE_URL. На хостинге локальный файл базы " +
          "не работает: файловая система доступна только для чтения. Заведи базу на " +
          "turso.tech и пропиши TURSO_DATABASE_URL и TURSO_AUTH_TOKEN в переменных " +
          "окружения проекта, затем передеплой.",
      );
    }
    return createClient({ url: "file:./data/app.db" });
  }

  const authToken = process.env.TURSO_AUTH_TOKEN;
  return createClient(authToken ? { url, authToken } : { url });
}

/** Клиент создаём лениво: иначе падение случится на импорте модуля. */
function getClient(): Client {
  return (globalForDb.cs2Db ??= createDbClient());
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS reels (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    provider TEXT NOT NULL,
    title TEXT NOT NULL,
    map TEXT NOT NULL,
    side TEXT NOT NULL,
    type TEXT NOT NULL,
    spot TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'ready',
    caption TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS reels_map_idx ON reels (map, side, type)`,
  `CREATE TABLE IF NOT EXISTS tactics (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    map TEXT NOT NULL,
    side TEXT NOT NULL,
    round_type TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS tactics_map_idx ON tactics (map, side)`,
  `CREATE TABLE IF NOT EXISTS tactic_steps (
    id TEXT PRIMARY KEY,
    tactic_id TEXT NOT NULL REFERENCES tactics(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    role TEXT NOT NULL,
    action TEXT NOT NULL,
    reel_id TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS tactic_steps_tactic_idx ON tactic_steps (tactic_id, position)`,
];

/**
 * Догоняющие изменения для баз, созданных прошлыми версиями схемы. Каждое
 * выполняется отдельно и молча падает, если уже применено, поэтому порядок
 * важен: сначала колонки, потом индексы по ним.
 */
const ALTERS = [
  `ALTER TABLE reels ADD COLUMN status TEXT NOT NULL DEFAULT 'ready'`,
  `ALTER TABLE reels ADD COLUMN caption TEXT NOT NULL DEFAULT ''`,
  `CREATE INDEX IF NOT EXISTS reels_status_idx ON reels (status, created_at)`,
  // Один и тот же ролик не должен приехать дважды при повторном импорте.
  // На старой базе с дублями индекс просто не создастся — это не фатально.
  `CREATE UNIQUE INDEX IF NOT EXISTS reels_url_idx ON reels (url)`,
];

async function migrate(client: Client) {
  for (const statement of SCHEMA) {
    await client.execute(statement);
  }
  for (const statement of ALTERS) {
    try {
      await client.execute(statement);
    } catch {
      // колонка уже есть — это нормальный путь на любой заполненной базе
    }
  }
}

export async function db(): Promise<Client> {
  const client = getClient();

  // Упавшую миграцию не кэшируем: иначе одна ошибка кладёт приложение
  // до перезапуска процесса, хотя следующая попытка могла бы пройти.
  const ready = (globalForDb.cs2DbReady ??= migrate(client).catch((error) => {
    globalForDb.cs2DbReady = undefined;
    throw error;
  }));
  await ready;
  return client;
}

export function newId(): string {
  return crypto.randomUUID();
}
