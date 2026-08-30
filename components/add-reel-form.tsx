"use client";

import { useActionState } from "react";
import { addReelAction, type FormState } from "@/app/actions";
import { MAPS, REEL_TYPES, SIDES } from "@/lib/domain";
import { AuthorField } from "./player-name";
import { Field, FormError, SegmentedRadio, SubmitButton, inputClass } from "./form-bits";

export function AddReelForm({ defaultMap }: { defaultMap: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(addReelAction, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthorField />
      <FormError message={state.error} />

      <Field
        label="Ссылка на видео"
        hint="Instagram, YouTube, TikTok — вставь ссылку из «Поделиться»"
      >
        <input
          name="url"
          type="url"
          inputMode="url"
          required
          placeholder="https://www.instagram.com/reel/…"
          className={inputClass}
        />
      </Field>

      <Field label="Название" hint="Коротко и по делу: «инст-смок на окно со спавна»">
        <input name="title" required maxLength={120} placeholder="инст-смок на окно" className={inputClass} />
      </Field>

      <Field label="Карта">
        <select name="map" defaultValue={defaultMap} required className={inputClass}>
          <option value="">— выбери карту —</option>
          {MAPS.map((map) => (
            <option key={map.slug} value={map.slug}>
              {map.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Сторона">
        <SegmentedRadio
          name="side"
          defaultValue="t"
          options={SIDES.map((side) => ({ value: side.slug, label: side.label }))}
        />
      </Field>

      <Field label="Тип">
        <select name="type" defaultValue="inst-smoke" required className={inputClass}>
          {REEL_TYPES.map((type) => (
            <option key={type.slug} value={type.slug}>
              {type.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Точка" hint="Откуда и куда: «T-спавн → окно». По этому полю работает поиск.">
        <input name="spot" maxLength={80} placeholder="T-спавн → окно" className={inputClass} />
      </Field>

      <Field label="Заметка" hint="Необязательно: тайминги, с какого угла, что дальше делать">
        <textarea name="notes" rows={3} className={`${inputClass} resize-y`} />
      </Field>

      <SubmitButton>Сохранить</SubmitButton>
    </form>
  );
}
