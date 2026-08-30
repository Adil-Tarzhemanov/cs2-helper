"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useHydrated } from "@/lib/use-hydrated";

const KEY = "cs2:favorites";
const EVENT = "cs2:favorites-changed";

export type FavoriteKind = "reel" | "tactic";

const EMPTY: string[] = [];

// useSyncExternalStore требует стабильную ссылку между вызовами, пока строка
// в localStorage не изменилась — иначе рендер зациклится.
let cachedRaw: string | null = null;
let cachedKeys: string[] = EMPTY;

function getSnapshot(): string[] {
  let raw: string;
  try {
    raw = window.localStorage.getItem(KEY) ?? "";
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedKeys;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedKeys = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : EMPTY;
  } catch {
    cachedKeys = EMPTY;
  }
  return cachedKeys;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function writeAll(keys: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(keys));
  } catch {
    // приватный режим — избранное просто не сохранится
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/**
 * Избранное личное и живёт в браузере: общего аккаунта нет, да и «мои закладки»
 * у каждого свои — синхронизировать их между людьми смысла нет.
 */
export function useFavorites() {
  const keys = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const hydrated = useHydrated();

  return {
    keys,
    ready: hydrated,
    has: (kind: FavoriteKind, id: string) => keys.includes(`${kind}:${id}`),
    toggle: (kind: FavoriteKind, id: string) => {
      const key = `${kind}:${id}`;
      writeAll(keys.includes(key) ? keys.filter((k) => k !== key) : [key, ...keys]);
    },
  };
}

export function FavoriteButton({
  kind,
  id,
  className = "",
}: {
  kind: FavoriteKind;
  id: string;
  className?: string;
}) {
  const { has, toggle, ready } = useFavorites();
  const active = ready && has(kind, id);

  return (
    <button
      type="button"
      aria-label={active ? "Убрать из избранного" : "В избранное"}
      aria-pressed={active}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(kind, id);
      }}
      className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${
        active ? "text-accent" : "text-muted hover:text-foreground"
      } ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.2-4.1 5.9-.9z" />
      </svg>
    </button>
  );
}

export type PinnedItem = {
  kind: FavoriteKind;
  id: string;
  title: string;
  subtitle: string;
};

/**
 * Список избранного собирается на клиенте: сервер не знает, что отмечено в
 * этом браузере, поэтому получает весь короткий список и фильтрует его здесь.
 */
export function FavoritesList({ items }: { items: PinnedItem[] }) {
  const { keys, ready } = useFavorites();
  if (!ready) return null;

  const order = new Map(keys.map((key, index) => [key, index]));
  const pinned = items
    .filter((item) => order.has(`${item.kind}:${item.id}`))
    .sort(
      (a, b) =>
        (order.get(`${a.kind}:${a.id}`) ?? 0) - (order.get(`${b.kind}:${b.id}`) ?? 0),
    );

  if (pinned.length === 0) return null;

  return (
    <section className="mb-6">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted">
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 text-accent">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.2-4.1 5.9-.9z" />
        </svg>
        Избранное
      </h2>
      <ul className="flex flex-col gap-2">
        {pinned.map((item) => (
          <li key={`${item.kind}:${item.id}`}>
            <Link
              href={item.kind === "reel" ? `/reels/${item.id}` : `/tactics/${item.id}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5 transition-colors hover:bg-surface-hover"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{item.title}</span>
                <span className="block truncate text-xs text-muted">{item.subtitle}</span>
              </span>
              <FavoriteButton kind={item.kind} id={item.id} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
