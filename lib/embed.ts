export type Provider = "instagram" | "youtube" | "tiktok" | "other";

export type ParsedLink = {
  provider: Provider;
  /** Ссылка на встраиваемый плеер, или null если провайдер не умеет в iframe. */
  embedUrl: string | null;
  /** Нормализованная ссылка на оригинал — её открываем «наружу». */
  canonicalUrl: string;
  /** Вертикальный ролик рисуем узкой колонкой, горизонтальный — 16:9. */
  aspect: "vertical" | "wide";
};

/**
 * Инстаграм не отдаёт превью без Facebook App-токена, поэтому мы храним только
 * ссылку и играем её в официальном iframe. То же для тикток/ютуб-шортсов.
 */
export function parseLink(rawUrl: string): ParsedLink {
  const url = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { provider: "other", embedUrl: null, canonicalUrl: url, aspect: "vertical" };
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "instagram.com" || host.endsWith(".instagram.com")) {
    // /reel/CODE/, /reels/CODE/, /p/CODE/, /tv/CODE/
    const match = parsed.pathname.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
    if (match) {
      const code = match[2];
      return {
        provider: "instagram",
        embedUrl: `https://www.instagram.com/reel/${code}/embed/captioned/`,
        canonicalUrl: `https://www.instagram.com/reel/${code}/`,
        aspect: "vertical",
      };
    }
    return { provider: "instagram", embedUrl: null, canonicalUrl: url, aspect: "vertical" };
  }

  if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") {
    let id: string | null = null;
    let vertical = false;
    if (host === "youtu.be") {
      id = parsed.pathname.slice(1) || null;
    } else if (parsed.pathname.startsWith("/shorts/")) {
      id = parsed.pathname.split("/")[2] ?? null;
      vertical = true;
    } else {
      id = parsed.searchParams.get("v");
    }
    if (id) {
      const start = parsed.searchParams.get("t")?.replace(/[^0-9]/g, "");
      const suffix = start ? `?start=${start}` : "";
      return {
        provider: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}${suffix}`,
        canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
        aspect: vertical ? "vertical" : "wide",
      };
    }
    return { provider: "youtube", embedUrl: null, canonicalUrl: url, aspect: "wide" };
  }

  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    const match = parsed.pathname.match(/\/video\/(\d+)/);
    if (match) {
      return {
        provider: "tiktok",
        embedUrl: `https://www.tiktok.com/embed/v2/${match[1]}`,
        canonicalUrl: url,
        aspect: "vertical",
      };
    }
    // Короткие ссылки vm.tiktok.com редиректятся — id заранее не знаем.
    return { provider: "tiktok", embedUrl: null, canonicalUrl: url, aspect: "vertical" };
  }

  return { provider: "other", embedUrl: null, canonicalUrl: url, aspect: "wide" };
}

export const PROVIDER_LABEL: Record<Provider, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  other: "Ссылка",
};

/**
 * Из произвольного текста — выгрузки, буфера обмена, поля «Поделиться» —
 * берём только то, что раскрывается в конкретный ролик: ссылки на профиль,
 * хвосты предложений и прочий мусор отсеиваются.
 */
export function extractVideoUrls(raw: string): string[] {
  const matches = raw.match(/https?:\/\/[^\s"'<>\)]+/g) ?? [];
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const match of matches) {
    const url = match.replace(/[.,;]+$/, "");
    const link = parseLink(url);
    if (link.embedUrl === null || seen.has(link.canonicalUrl)) continue;
    seen.add(link.canonicalUrl);
    urls.push(url);
  }
  return urls;
}
