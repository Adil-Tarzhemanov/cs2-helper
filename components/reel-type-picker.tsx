"use client";

import { REEL_TYPES } from "@/lib/domain";
import { CheckboxOption } from "./form-bits";

/**
 * Типы у ролика множественные: одна раскидка часто и смок, и молик, и флешка.
 * Выбранное уходит в форму несколькими полями `type` — на сервере их собирает
 * formData.getAll.
 */
export function ReelTypePicker({
  selected = [],
  guessed = false,
}: {
  selected?: readonly string[];
  /** Отмеченное подставила подсказка по подписи — помечаем точкой, чтобы проверили. */
  guessed?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted">Тип</span>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {REEL_TYPES.map((type) => (
          <CheckboxOption
            key={type.slug}
            name="type"
            value={type.slug}
            label={type.label}
            defaultChecked={selected.includes(type.slug)}
            guessed={guessed && selected.includes(type.slug)}
            wide
          />
        ))}
      </div>
      <span className="text-[11px] text-muted/70">
        Можно отметить несколько — ролик бывает сразу про смоки и про молики
      </span>
    </div>
  );
}
