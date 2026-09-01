"use client";

import { useActionState } from "react";
import { saveReelAction, type FormState } from "@/app/actions";
import { MAPS, SIDES } from "@/lib/domain";
import { AuthorField } from "./player-name";
import { Field, FormError, SegmentedRadio, SubmitButton, inputClass } from "./form-bits";
import { ReelTypePicker } from "./reel-type-picker";

export type ReelFormValues = {
  /** Есть только у правки — по нему сервер и отличает её от добавления. */
  id?: string;
  url: string;
  title: string;
  map: string;
  side: string;
  types: readonly string[];
  spot: string;
  notes: string;
};

export function ReelForm({ initial }: { initial: ReelFormValues }) {
  const [state, formAction] = useActionState<FormState, FormData>(saveReelAction, {});
  const editing = Boolean(initial.id);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* Автор — тот, кто ролик принёс: при правке его не переписываем. */}
      {editing ? <input type="hidden" name="id" value={initial.id} /> : <AuthorField />}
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
          defaultValue={initial.url}
          placeholder="https://www.instagram.com/reel/…"
          className={inputClass}
        />
      </Field>

      <Field label="Название" hint="Коротко и по делу: «инст-смок на окно со спавна»">
        <input
          name="title"
          required
          maxLength={120}
          defaultValue={initial.title}
          placeholder="инст-смок на окно"
          className={inputClass}
        />
      </Field>

      <Field label="Карта">
        <select name="map" defaultValue={initial.map} required className={inputClass}>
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
          defaultValue={initial.side}
          options={SIDES.map((side) => ({ value: side.slug, label: side.label }))}
        />
      </Field>

      <ReelTypePicker selected={initial.types} />

      <Field label="Точка" hint="Откуда и куда: «T-спавн → окно». По этому полю работает поиск.">
        <input
          name="spot"
          maxLength={80}
          defaultValue={initial.spot}
          placeholder="T-спавн → окно"
          className={inputClass}
        />
      </Field>

      <Field label="Заметка" hint="Необязательно: тайминги, с какого угла, что дальше делать">
        <textarea
          name="notes"
          rows={3}
          defaultValue={initial.notes}
          className={`${inputClass} resize-y`}
        />
      </Field>

      <SubmitButton>{editing ? "Сохранить правки" : "Сохранить"}</SubmitButton>
    </form>
  );
}
