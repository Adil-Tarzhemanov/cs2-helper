"use client";

import { useFormStatus } from "react-dom";

/**
 * Подтверждение через confirm() — грубо, но это единственная деструктивная
 * кнопка в приложении, и лишний слой модалок ради неё не нужен.
 */
export function DeleteButton({ confirmText }: { confirmText: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
      className="rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
    >
      {pending ? "удаляю…" : "удалить"}
    </button>
  );
}
