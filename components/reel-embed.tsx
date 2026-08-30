import { PROVIDER_LABEL, parseLink } from "@/lib/embed";

/**
 * Чужие ролики мы не храним, а показываем официальным iframe провайдера.
 * Ссылка «открыть оригинал» есть всегда — на случай, если браузер режет
 * сторонние фреймы или ролик доступен только в приложении.
 */
export function ReelEmbed({ url }: { url: string }) {
  const { embedUrl, canonicalUrl, aspect, provider } = parseLink(url);

  if (!embedUrl) {
    return (
      <a
        href={canonicalUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-6 transition-colors hover:bg-surface-hover"
      >
        <span>
          <span className="block text-sm font-medium">Открыть на {PROVIDER_LABEL[provider]}</span>
          <span className="block truncate text-xs text-muted">{canonicalUrl}</span>
        </span>
        <span className="text-accent">↗</span>
      </a>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        className={
          aspect === "vertical"
            ? "mx-auto w-full max-w-[400px] h-[min(72vh,680px)] overflow-hidden rounded-xl border border-border bg-black"
            : "w-full aspect-video overflow-hidden rounded-xl border border-border bg-black"
        }
      >
        <iframe
          src={embedUrl}
          title="Видео"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          scrolling="no"
          className="size-full border-0"
        />
      </div>
      <a
        href={canonicalUrl}
        target="_blank"
        rel="noreferrer"
        className="self-center text-xs text-muted underline decoration-border underline-offset-4 hover:text-foreground"
      >
        Открыть оригинал на {PROVIDER_LABEL[provider]} ↗
      </a>
    </div>
  );
}
