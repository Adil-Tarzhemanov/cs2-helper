"use client";

import { useActionState } from "react";
import { sortReelAction, type FormState } from "@/app/actions";
import { MAPS, REEL_TYPES, SIDES } from "@/lib/domain";
import type { Guess } from "@/lib/guess";
import { Field, FormError, RadioOption, SubmitButton, inputClass } from "./form-bits";

export function InboxForm({
  reelId,
  defaultTitle,
  guess,
}: {
  reelId: string;
  defaultTitle: string;
  guess: Guess;
}) {
  // key по ролику: после перехода к следующему форма должна сброситься.
  const [state, formAction] = useActionState<FormState, FormData>(sortReelAction, {});

  return (
    <form action={formAction} key={reelId} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={reelId} />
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

      <Field label="Название" hint="Если оставить пустым — соберётся из карты и типа">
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

      <SubmitButton>Сохранить и дальше</SubmitButton>
    </form>
  );
}
