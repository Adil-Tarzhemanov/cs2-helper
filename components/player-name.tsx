"use client";

import { useState, useSyncExternalStore } from "react";
import { useHydrated } from "@/lib/use-hydrated";

const KEY = "cs2:name";
const EVENT = "cs2:name-changed";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function write(name: string) {
  try {
    window.localStorage.setItem(KEY, name);
  } catch {
    // приватный режим — просто не запомним имя
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/**
 * Входа в приложение нет, имя нужно только как подпись «кто это залил».
 * Держим его в localStorage и синхронизируем между вкладками и компонентами.
 */
export function usePlayerName() {
  const name = useSyncExternalStore(subscribe, getSnapshot, () => "");
  return { name, setName: write };
}

export function AuthorField() {
  const { name } = usePlayerName();
  return <input type="hidden" name="author" value={name} />;
}

export function PlayerBadge() {
  const { name, setName } = usePlayerName();
  const hydrated = useHydrated();
  const [draft, setDraft] = useState<string | null>(null);

  // Форма открыта либо по клику (есть черновик), либо сама при первом заходе.
  const editing = draft !== null || (hydrated && !name);

  if (!hydrated) return <div className="h-8 w-20" />;

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setDraft(name)}
        className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-background">
          {(name || "?").slice(0, 1).toUpperCase()}
        </span>
        {name || "кто ты?"}
      </button>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const value = (draft ?? "").trim();
        if (!value) return;
        setName(value);
        setDraft(null);
      }}
      className="flex items-center gap-2"
    >
      <input
        autoFocus
        value={draft ?? name}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="твой ник"
        maxLength={24}
        className="w-32 rounded-full border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent"
      />
      <button
        type="submit"
        className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-background"
      >
        ок
      </button>
    </form>
  );
}
