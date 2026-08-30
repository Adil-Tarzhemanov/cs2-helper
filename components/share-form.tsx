"use client";

import { useActionState } from "react";
import { captureSharedAction, type FormState } from "@/app/actions";
import { MAPS, REEL_TYPES, SIDES } from "@/lib/domain";
import type { Guess } from "@/lib/guess";
import { AuthorField } from "./player-name";
import { Field, FormError, RadioOption, SubmitButton, inputClass } from "./form-bits";

export function ShareForm({
  url,
  defaultTitle,
  guess,
}: {
  url: string;
  defaultTitle: string;
  guess: Guess;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(captureSharedAction, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthorField />
      <input type="hidden" name="url" value={url} />
      <FormError message={state.error} />

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted">Карта</span>
        <div className="grid grid-cols-3 gap-1.5">
          {MAPS.map((map) => (
            <RadioOption
              key={map.slug}
              name="map"
              value={map.slug}
              label={map.name}
              checked={guess.map === map.slug}
              guessed={guess.map === map.slug}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted">Сторона</span>
        <div className="grid grid-cols-3 gap-1.5">
          {SIDES.map((side) => (
            <RadioOption
              key={side.slug}
              name="side"
              value={side.slug}
              label={side.label}
              checked={guess.side ? guess.side === side.slug : side.slug === "t"}
              guessed={guess.side === side.slug}
              wide
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted">Тип</span>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {REEL_TYPES.map((type) => (
            <RadioOption
              key={type.slug}
              name="type"
              value={type.slug}
              label={type.label}
              checked={guess.type === type.slug}
              guessed={guess.type === type.slug}
              wide
            />
          ))}
        </div>
      </div>

      <Field label="Название" hint="Пусто — соберётся из карты и типа">
        <input
          name="title"
          defaultValue={defaultTitle}
          maxLength={120}
          placeholder="инст-смок на окно"
          className={inputClass}
        />
      </Field>

      <Field label="Точка">
        <input name="spot" maxLength={80} placeholder="T-спавн → окно" className={inputClass} />
      </Field>

      <SubmitButton>Сохранить</SubmitButton>

      {/*
        Отдельная кнопка со своим значением mode: браузер кладёт в форму
        name/value только нажатой кнопки, так что валидация карты и типа
        здесь не мешает — их можно не выбирать.
      */}
      <button
        type="submit"
        name="mode"
        value="later"
        formNoValidate
        className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted transition-colors hover:text-foreground"
      >
        Отложить в разбор
      </button>
    </form>
  );
}
