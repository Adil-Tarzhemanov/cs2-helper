"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { importReelsAction, type ImportState } from "@/app/actions";
import { AuthorField } from "./player-name";
import { Field, FormError, SubmitButton, inputClass } from "./form-bits";

const URL_PATTERN = /https?:\/\/[^\s"'<>\)]+/g;

export function ImportForm() {
  const [state, formAction] = useActionState<ImportState, FormData>(importReelsAction, {});
  const [links, setLinks] = useState("");
  const [fileNote, setFileNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Файл выгрузки читаем прямо в браузере и оставляем только ссылки:
  // на сервер незачем тащить весь json со служебными полями.
  async function handleFile(file: File) {
    const text = await file.text();
    const urls = Array.from(new Set(text.match(URL_PATTERN) ?? []));
    const reels = urls.filter((url) => /instagram\.com\/(reel|reels|p|tv)\/|youtube\.com|youtu\.be|tiktok\.com/.test(url));
    setLinks(reels.join("\n"));
    setFileNote(
      reels.length > 0
        ? `${file.name}: нашлось ссылок на ролики — ${reels.length}`
        : `${file.name}: ссылок на ролики не нашлось`,
    );
  }

  if (state.result) {
    const { added, skipped, captioned } = state.result;
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-accent/40 bg-accent/10 p-4">
          <p className="text-sm font-semibold text-accent">Импорт готов</p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            <li>Добавлено: {added}</li>
            {skipped > 0 && <li className="text-muted">Уже были в базе: {skipped}</li>}
            {added > 0 && (
              <li className="text-muted">
                {captioned > 0
                  ? `Подписи подтянулись у ${captioned} — по ним подсветятся подсказки`
                  : "Подписи подтянуть не вышло, категории выберешь руками"}
              </li>
            )}
          </ul>
        </div>
        {added > 0 ? (
          <Link
            href="/inbox"
            className="rounded-xl bg-accent px-4 py-3 text-center text-sm font-semibold text-background"
          >
            Разобрать по категориям →
          </Link>
        ) : (
          <Link href="/" className="text-center text-sm text-accent">
            На главную
          </Link>
        )}
      </div>
    );
  }

  // На айфоне «Поделиться» приложение не увидит, поэтому вставка из буфера —
  // основной способ закинуть ссылку: скопировал в инстаграме и вставил сюда.
  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      const found = (text.match(URL_PATTERN) ?? []).join("\n");
      if (!found) {
        setFileNote("В буфере обмена ссылок не нашлось");
        return;
      }
      setLinks((current) => (current ? `${current.trim()}\n${found}` : found));
      setFileNote("");
    } catch {
      setFileNote("Браузер не дал доступ к буферу — вставь ссылку руками");
    }
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthorField />
      <FormError message={state.error} />

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => void pasteFromClipboard()}
          className="rounded-xl bg-surface border border-border py-3 text-sm font-medium transition-colors hover:bg-surface-hover"
        >
          Вставить из буфера обмена
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-xl border border-dashed border-border py-3 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
        >
          Выбрать файл выгрузки (.json / .html)
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.html,.htm,.txt"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        {fileNote && <p className="text-xs text-muted">{fileNote}</p>}
      </div>

      <Field label="Ссылки" hint="По одной в строке. Файл выше просто заполняет это поле.">
        <textarea
          name="links"
          rows={8}
          value={links}
          onChange={(event) => setLinks(event.target.value)}
          placeholder={"https://www.instagram.com/reel/…\nhttps://www.instagram.com/reel/…"}
          className={`${inputClass} resize-y font-mono text-xs`}
        />
      </Field>

      <label className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3">
        <input type="checkbox" name="captions" defaultChecked className="mt-0.5 size-4 accent-[var(--accent)]" />
        <span className="text-sm">
          Подтянуть названия роликов
          <span className="mt-0.5 block text-xs text-muted">
            По тексту подсветим карту и тип при разборе. У YouTube и TikTok название
            приходит всегда, у инстаграма почти никогда — он закрывает подпись
            логин-стеной, так что там категории выберешь руками.
          </span>
        </span>
      </label>

      <SubmitButton>Импортировать</SubmitButton>
    </form>
  );
}
