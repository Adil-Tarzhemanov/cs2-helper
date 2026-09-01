"use client";

import { useFormStatus } from "react-dom";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-muted/70">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-muted/60 focus:border-accent";

export function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-background transition-opacity disabled:opacity-60"
    >
      {pending ? "Сохраняю…" : children}
    </button>
  );
}

/** Крупный переключатель на всю ширину — попасть пальцем не глядя. */
export function SegmentedRadio({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: { value: string; label: string }[];
  defaultValue: string;
}) {
  return (
    <div className="grid grid-flow-col gap-1 rounded-xl border border-border bg-surface p-1">
      {options.map((option) => (
        <label key={option.value} className="relative">
          <input
            type="radio"
            name={name}
            value={option.value}
            defaultChecked={option.value === defaultValue}
            className="peer sr-only"
          />
          <span className="block cursor-pointer rounded-lg px-3 py-2 text-center text-sm text-muted peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-background">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
      {message}
    </p>
  );
}

/** Кнопка-радио: крупная, чтобы попадать пальцем, и с пометкой подсказки. */
export function RadioOption({
  name,
  value,
  label,
  checked,
  guessed,
  wide = false,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  guessed: boolean;
  wide?: boolean;
}) {
  return (
    <label className="relative">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={checked}
        required
        className="peer sr-only"
      />
      <span
        className={`block cursor-pointer rounded-xl border border-border bg-surface text-center text-sm text-muted transition-colors peer-checked:border-accent peer-checked:bg-accent/15 peer-checked:font-semibold peer-checked:text-accent ${
          wide ? "px-3 py-2.5" : "px-2 py-2.5"
        }`}
      >
        {label}
        {guessed && <span className="ml-1 text-[10px] text-accent">•</span>}
      </span>
    </label>
  );
}

/**
 * Чекбокс той же формы, что и RadioOption: у ролика типов бывает несколько,
 * а переключаться между «одно из» и «несколько» глазами по виду не нужно.
 */
export function CheckboxOption({
  name,
  value,
  label,
  defaultChecked,
  guessed = false,
  wide = false,
}: {
  name: string;
  value: string;
  label: string;
  defaultChecked: boolean;
  guessed?: boolean;
  wide?: boolean;
}) {
  return (
    <label className="relative">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <span
        className={`block cursor-pointer rounded-xl border border-border bg-surface text-center text-sm text-muted transition-colors peer-checked:border-accent peer-checked:bg-accent/15 peer-checked:font-semibold peer-checked:text-accent ${
          wide ? "px-3 py-2.5" : "px-2 py-2.5"
        }`}
      >
        {label}
        {guessed && <span className="ml-1 text-[10px] text-accent">•</span>}
      </span>
    </label>
  );
}
