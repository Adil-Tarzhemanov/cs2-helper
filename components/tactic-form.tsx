"use client";

import { useActionState, useState } from "react";
import { saveTacticAction, type FormState } from "@/app/actions";
import { MAPS, ROUND_TYPES, SIDES, reelTypesLabel } from "@/lib/domain";
import { AuthorField } from "./player-name";
import { Field, FormError, SegmentedRadio, SubmitButton, inputClass } from "./form-bits";

export type ReelOption = {
  id: string;
  title: string;
  map: string;
  side: string;
  types: readonly string[];
  spot: string;
};

export type TacticFormValues = {
  id?: string;
  name: string;
  map: string;
  side: string;
  roundType: string;
  notes: string;
  steps: { role: string; action: string; reelId: string | null }[];
};

const EMPTY_STEP = { role: "", action: "", reelId: null as string | null };

export function TacticForm({
  initial,
  reels,
}: {
  initial: TacticFormValues;
  reels: ReelOption[];
}) {
  const [state, formAction] = useActionState<FormState, FormData>(saveTacticAction, {});
  const [map, setMap] = useState(initial.map);
  const [steps, setSteps] = useState(
    initial.steps.length > 0 ? initial.steps : [{ ...EMPTY_STEP }],
  );

  // К шагу привязываем только раскладки с той же карты — иначе список нечитаем.
  const reelsOnMap = reels.filter((reel) => reel.map === map);

  const patchStep = (index: number, patch: Partial<(typeof steps)[number]>) =>
    setSteps((current) =>
      current.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    );

  const moveStep = (index: number, delta: number) =>
    setSteps((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthorField />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <FormError message={state.error} />

      <Field label="Название" hint="Так ты её найдёшь между раундами: «A-сплит через окно»">
        <input
          name="name"
          required
          maxLength={80}
          defaultValue={initial.name}
          placeholder="A-сплит через окно"
          className={inputClass}
        />
      </Field>

      <Field label="Карта">
        <select
          name="map"
          required
          value={map}
          onChange={(event) => setMap(event.target.value)}
          className={inputClass}
        >
          <option value="">— выбери карту —</option>
          {MAPS.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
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

      <Field label="Тип раунда">
        <select name="roundType" defaultValue={initial.roundType} required className={inputClass}>
          {ROUND_TYPES.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted">Кто что делает</span>
        <span className="-mt-1 text-[11px] text-muted/70">
          Необязательно — можно сохранить одно название, а роли расписать потом
        </span>

        {steps.map((step, index) => (
          <div key={index} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-surface-hover text-[11px] font-bold text-muted">
                {index + 1}
              </span>
              <input
                name="stepRole"
                value={step.role}
                onChange={(event) => patchStep(index, { role: event.target.value })}
                placeholder="кто (ник или роль)"
                maxLength={40}
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2.5 py-2 text-sm outline-none placeholder:text-muted/60 focus:border-accent"
              />
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  aria-label="Выше"
                  onClick={() => moveStep(index, -1)}
                  className="grid size-8 place-items-center rounded-md text-muted hover:text-foreground"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label="Ниже"
                  onClick={() => moveStep(index, 1)}
                  className="grid size-8 place-items-center rounded-md text-muted hover:text-foreground"
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label="Удалить шаг"
                  onClick={() => setSteps((current) => current.filter((_, i) => i !== index))}
                  className="grid size-8 place-items-center rounded-md text-muted hover:text-red-400"
                >
                  ×
                </button>
              </div>
            </div>

            <input
              name="stepAction"
              value={step.action}
              onChange={(event) => patchStep(index, { action: event.target.value })}
              placeholder="что делает: смок на CT, флешка через палас…"
              maxLength={200}
              className="mt-2 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm outline-none placeholder:text-muted/60 focus:border-accent"
            />

            <select
              name="stepReelId"
              value={step.reelId ?? ""}
              onChange={(event) => patchStep(index, { reelId: event.target.value || null })}
              className="mt-2 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm text-muted outline-none focus:border-accent"
            >
              <option value="">без видео</option>
              {reelsOnMap.map((reel) => (
                <option key={reel.id} value={reel.id}>
                  {reel.title}
                  {reel.types.length > 0 ? ` · ${reelTypesLabel(reel.types)}` : ""}
                  {reel.spot ? ` · ${reel.spot}` : ""}
                </option>
              ))}
            </select>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setSteps((current) => [...current, { ...EMPTY_STEP }])}
          className="rounded-xl border border-dashed border-border py-2.5 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
        >
          + ещё шаг
        </button>
      </div>

      <Field label="Заметка" hint="Что делаем, если план сломался">
        <textarea
          name="notes"
          rows={3}
          defaultValue={initial.notes}
          className={`${inputClass} resize-y`}
        />
      </Field>

      <SubmitButton>{initial.id ? "Сохранить изменения" : "Создать тактику"}</SubmitButton>
    </form>
  );
}
