export const MAPS = [
  { slug: "mirage", name: "Mirage", ru: "Мираж" },
  { slug: "inferno", name: "Inferno", ru: "Инферно" },
  { slug: "dust2", name: "Dust II", ru: "Даст" },
  { slug: "ancient", name: "Ancient", ru: "Эншент" },
  { slug: "nuke", name: "Nuke", ru: "Нюк" },
  { slug: "anubis", name: "Anubis", ru: "Анубис" },
  { slug: "train", name: "Train", ru: "Трейн" },
  { slug: "overpass", name: "Overpass", ru: "Оверпасс" },
  { slug: "vertigo", name: "Vertigo", ru: "Вертиго" },
] as const;

export type MapSlug = (typeof MAPS)[number]["slug"];

export const MAP_SLUGS = MAPS.map((m) => m.slug) as MapSlug[];

export function findMap(slug: string) {
  return MAPS.find((m) => m.slug === slug);
}

export const SIDES = [
  { slug: "t", label: "T", full: "Атака" },
  { slug: "ct", label: "CT", full: "Защита" },
  { slug: "both", label: "Обе", full: "Обе стороны" },
] as const;

export type Side = (typeof SIDES)[number]["slug"];

export const SIDE_SLUGS = SIDES.map((s) => s.slug) as Side[];

export function sideLabel(slug: string) {
  return SIDES.find((s) => s.slug === slug)?.label ?? slug;
}

/** Тип видео — второй фасет после карты и стороны. */
export const REEL_TYPES = [
  { slug: "inst-smoke", label: "Инст-смоки", short: "инст" },
  { slug: "smoke", label: "Смоки", short: "смок" },
  { slug: "flash", label: "Флешки", short: "флеш" },
  { slug: "molotov", label: "Молотовы", short: "моло" },
  { slug: "he", label: "Гранаты HE", short: "HE" },
  { slug: "setup", label: "Сетапы", short: "сетап" },
  { slug: "retake", label: "Ретейки", short: "ретейк" },
  { slug: "fake", label: "Фейки", short: "фейк" },
  { slug: "movement", label: "Мувмент и байты", short: "мувмент" },
  { slug: "analysis", label: "Разборы", short: "разбор" },
] as const;

export type ReelType = (typeof REEL_TYPES)[number]["slug"];

export const REEL_TYPE_SLUGS = REEL_TYPES.map((t) => t.slug) as ReelType[];

export function reelTypeLabel(slug: string) {
  return REEL_TYPES.find((t) => t.slug === slug)?.label ?? slug;
}

/**
 * Один ролик обычно про несколько вещей сразу: раскидка бывает и смоком, и
 * молотовом. Поэтому типов у видео список, а в базе он лежит одной строкой
 * «smoke,molotov» — отдельная таблица ради десятка слагов тут лишняя.
 */
export function parseReelTypes(value: string): ReelType[] {
  const chosen = new Set(value.split(",").map((part) => part.trim()));
  return REEL_TYPE_SLUGS.filter((slug) => chosen.has(slug));
}

/** Порядок всегда как в REEL_TYPES — чтобы одинаковые наборы выглядели одинаково. */
export function serializeReelTypes(types: readonly string[]): string {
  const chosen = new Set(types);
  return REEL_TYPE_SLUGS.filter((slug) => chosen.has(slug)).join(",");
}

export function reelTypesLabel(types: readonly string[]): string {
  return types.map(reelTypeLabel).join(" · ");
}

export const ROUND_TYPES = [
  { slug: "default", label: "Дефолт" },
  { slug: "pistol", label: "Пистолетка" },
  { slug: "force", label: "Форс" },
  { slug: "eco", label: "Эко" },
  { slug: "anti-eco", label: "Анти-эко" },
  { slug: "retake", label: "Ретейк" },
] as const;

export type RoundType = (typeof ROUND_TYPES)[number]["slug"];

export const ROUND_TYPE_SLUGS = ROUND_TYPES.map((r) => r.slug) as RoundType[];

export function roundTypeLabel(slug: string) {
  return ROUND_TYPES.find((r) => r.slug === slug)?.label ?? slug;
}

export function isMapSlug(value: string): value is MapSlug {
  return MAP_SLUGS.includes(value as MapSlug);
}

export function isSide(value: string): value is Side {
  return SIDE_SLUGS.includes(value as Side);
}

export function isReelType(value: string): value is ReelType {
  return REEL_TYPE_SLUGS.includes(value as ReelType);
}

export function isRoundType(value: string): value is RoundType {
  return ROUND_TYPE_SLUGS.includes(value as RoundType);
}
