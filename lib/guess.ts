import type { MapSlug, ReelType, Side } from "./domain";
import type { ParsedLink } from "./embed";

/**
 * Смотреть видео мы не умеем, поэтому единственная зацепка для авторазбора —
 * подпись под роликом. Угадывание всегда показывается как подсказка, которую
 * человек подтверждает: ошибиться тут дешевле, чем молча положить не туда.
 */

const MAP_WORDS: [MapSlug, string[]][] = [
  ["mirage", ["mirage", "мираж", "мирага", "мираге"]],
  ["inferno", ["inferno", "инферно", "инфа", "инферне"]],
  ["dust2", ["dust2", "dust 2", "dust ii", "даст2", "даст 2", "дасте", "де_даст"]],
  ["ancient", ["ancient", "эншент", "эйншент", "аншент"]],
  ["nuke", ["nuke", "нюк", "нюке"]],
  ["anubis", ["anubis", "анубис", "анубисе"]],
  ["train", ["train", "трейн", "трэйн", "трейне"]],
  ["overpass", ["overpass", "оверпасс", "оверпас"]],
  ["vertigo", ["vertigo", "вертиго"]],
];

const SIDE_WORDS: [Side, string[]][] = [
  ["t", ["за т", "t-side", "tside", "за терров", "террор", "атак", "нападени"]],
  ["ct", ["за ct", "ct-side", "ctside", "ct side", "контр", "защит", "оборон"]],
];

// Порядок важен: «инст-смок» должен победить общий «смок».
const TYPE_WORDS: [ReelType, string[]][] = [
  ["inst-smoke", ["инст-смок", "инст смок", "инстсмок", "inst smoke", "instant smoke", "one way smoke"]],
  ["flash", ["флеш", "flash", "flashbang", "ослепл"]],
  ["molotov", ["молот", "molotov", "molly", "зажигател", "incendiary", "инсен"]],
  ["he", ["he-гранат", "he нейд", "he nade", "hegrenade", "осколоч"]],
  ["smoke", ["смок", "smoke", "дымов"]],
  ["retake", ["ретейк", "ретэйк", "retake"]],
  ["fake", ["фейк", "fake"]],
  ["setup", ["сетап", "setup", "расстанов", "позици", "раскид"]],
  ["movement", ["мувмент", "movement", "прыж", "bhop", "банихоп", "jump throw"]],
  ["analysis", ["разбор", "гайд", "guide", "tutorial", "туториал"]],
];

export type Guess = { map?: MapSlug; side?: Side; types: ReelType[] };

function findFirst<T>(text: string, table: [T, string[]][]): T | undefined {
  for (const [value, words] of table) {
    if (words.some((word) => text.includes(word))) return value;
  }
  return undefined;
}

/**
 * Типов в подписи может быть несколько сразу («смок + молик на окно»), поэтому
 * собираем все. Найденные слова вырезаем из текста: иначе «инст-смок» засчитался
 * бы ещё и как обычный «смок» — порядок TYPE_WORDS от частного к общему.
 */
function findAll<T>(text: string, table: [T, string[]][]): T[] {
  const found: T[] = [];
  let rest = text;
  for (const [value, words] of table) {
    let hit = false;
    for (const word of words) {
      if (!rest.includes(word)) continue;
      hit = true;
      rest = rest.split(word).join(" ");
    }
    if (hit) found.push(value);
  }
  return found;
}

export function guessFromText(raw: string): Guess {
  const text = raw.toLowerCase();
  return {
    map: findFirst(text, MAP_WORDS),
    side: findFirst(text, SIDE_WORDS),
    types: findAll(text, TYPE_WORDS),
  };
}

function decodeEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

/**
 * YouTube и TikTok отдают название ролика публичным oEmbed — без ключей и
 * честно. Инстаграм на серверный запрос присылает JS-заглушку с логин-стеной,
 * так что подпись оттуда достаётся редко; если её нет — возвращаем null и
 * молчим, но мусор из скриптов за подпись не выдаём.
 */
async function fetchText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
        "accept-language": "ru,en;q=0.9",
      },
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}

async function fetchOembedTitle(endpoint: string): Promise<string | null> {
  const body = await fetchText(endpoint);
  if (!body) return null;
  try {
    const data = JSON.parse(body) as { title?: unknown; author_name?: unknown };
    const title = typeof data.title === "string" ? data.title : "";
    const author = typeof data.author_name === "string" ? data.author_name : "";
    const text = [title, author].filter(Boolean).join(" · ").trim();
    return text.length > 3 ? text.slice(0, 600) : null;
  } catch {
    return null;
  }
}

async function fetchInstagramCaption(embedUrl: string): Promise<string | null> {
  const html = await fetchText(embedUrl);
  if (!html) return null;

  // Без блока Caption на странице подписи нет — дальше идти незачем.
  const block = html.match(/class="Caption"[\s\S]{0,4000}?<\/div>/i)?.[0];
  if (!block) return null;

  const text = decodeEntities(block.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return text.length > 3 ? text.slice(0, 600) : null;
}

export async function fetchDescription(link: ParsedLink): Promise<string | null> {
  if (link.provider === "youtube") {
    return fetchOembedTitle(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link.canonicalUrl)}`,
    );
  }
  if (link.provider === "tiktok") {
    return fetchOembedTitle(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(link.canonicalUrl)}`,
    );
  }
  if (link.provider === "instagram" && link.embedUrl) {
    return fetchInstagramCaption(link.embedUrl);
  }
  return null;
}
