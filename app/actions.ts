"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createReel,
  deleteReel,
  findReelByUrl,
  importReels,
  postponeReel,
  sortReel,
  updateReel,
} from "@/lib/reels";
import { createTactic, deleteTactic, updateTactic } from "@/lib/tactics";
import { findMap, isMapSlug, isReelType, isRoundType, isSide, reelTypeLabel } from "@/lib/domain";
import type { ReelType } from "@/lib/domain";
import { extractVideoUrls } from "@/lib/embed";

export type FormState = { error?: string };

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** Типов у ролика несколько — чекбоксы приходят одним именем много раз. */
function reelTypes(formData: FormData): ReelType[] {
  return formData
    .getAll("type")
    .map((value) => String(value).trim())
    .filter((value): value is ReelType => isReelType(value));
}

const NO_TYPE = "Отметь хотя бы один тип";

/** Одна форма на добавление и на правку: отличает их только скрытый id. */
export async function saveReelAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "id");
  const url = text(formData, "url");
  const title = text(formData, "title");
  const map = text(formData, "map");
  const side = text(formData, "side");
  const types = reelTypes(formData);
  const author = text(formData, "author") || "Аноним";

  if (!url) return { error: "Вставь ссылку на видео" };
  try {
    new URL(url);
  } catch {
    return { error: "Это не похоже на ссылку — нужен полный адрес с https://" };
  }
  if (!title) return { error: "Дай короткое название, чтобы потом найти" };
  if (!isMapSlug(map)) return { error: "Выбери карту" };
  if (!isSide(side)) return { error: "Выбери сторону" };
  if (types.length === 0) return { error: NO_TYPE };

  // Ссылка уникальна: если её поменяли на уже сохранённую, честнее сказать об
  // этом, чем упасть на индексе.
  const twin = await findReelByUrl(url);
  if (twin && twin.id !== id) {
    return { error: `Такая ссылка уже сохранена — «${twin.title}»` };
  }

  const fields = {
    url,
    title,
    map,
    side,
    types,
    spot: text(formData, "spot"),
    notes: text(formData, "notes"),
  };

  if (id) {
    await updateReel(id, fields);
    revalidatePath("/", "layout");
    redirect(`/reels/${id}`);
  }

  await createReel({ ...fields, author });

  revalidatePath("/", "layout");
  // Фильтр на карте — по одному типу, ведём на первый из выбранных.
  redirect(`/m/${map}?side=${side === "both" ? "all" : side}&type=${types[0]}`);
}

export async function deleteReelAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  const map = text(formData, "map");
  if (!id) return;
  await deleteReel(id);
  revalidatePath("/", "layout");
  redirect(map ? `/m/${map}` : "/");
}

function parseSteps(formData: FormData) {
  const roles = formData.getAll("stepRole").map((value) => String(value).trim());
  const actions = formData.getAll("stepAction").map((value) => String(value).trim());
  const reelIds = formData.getAll("stepReelId").map((value) => String(value).trim());

  return roles
    .map((role, index) => ({
      role,
      action: actions[index] ?? "",
      reelId: reelIds[index] ? reelIds[index] : null,
    }))
    .filter((step) => step.role !== "" || step.action !== "");
}

export async function saveTacticAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "id");
  const name = text(formData, "name");
  const map = text(formData, "map");
  const side = text(formData, "side");
  const roundType = text(formData, "roundType");
  const author = text(formData, "author") || "Аноним";

  if (!name) return { error: "Назови тактику — по названию её и будешь искать" };
  if (!isMapSlug(map)) return { error: "Выбери карту" };
  if (!isSide(side)) return { error: "Выбери сторону" };
  if (!isRoundType(roundType)) return { error: "Выбери тип раунда" };

  // Шаги необязательны: иногда достаточно названия, а расписать роли можно потом.
  const steps = parseSteps(formData);

  const input = { name, map, side, roundType, notes: text(formData, "notes"), author, steps };

  let tacticId = id;
  if (id) {
    await updateTactic(id, input);
  } else {
    tacticId = await createTactic(input);
  }

  revalidatePath("/", "layout");
  redirect(`/tactics/${tacticId}`);
}

export async function deleteTacticAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  const map = text(formData, "map");
  if (!id) return;
  await deleteTactic(id);
  revalidatePath("/", "layout");
  redirect(map ? `/m/${map}` : "/");
}

export type ImportState = {
  error?: string;
  result?: { added: number; skipped: number; captioned: number };
};

export async function importReelsAction(
  _prev: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const raw = text(formData, "links");
  const author = text(formData, "author") || "Аноним";
  const withCaptions = formData.get("captions") === "on";

  if (!raw) return { error: "Вставь ссылки или выбери файл выгрузки" };

  const urls = extractVideoUrls(raw);
  if (urls.length === 0) {
    return {
      error:
        "Ссылок на ролики не нашлось. Нужны прямые ссылки вида instagram.com/reel/… — ссылки на профиль не подойдут.",
    };
  }

  const result = await importReels(urls, author, withCaptions);
  revalidatePath("/", "layout");
  return { result };
}

export async function sortReelAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "id");
  const map = text(formData, "map");
  const side = text(formData, "side");
  const types = reelTypes(formData);

  if (!id) return { error: "Ролик не найден" };
  if (!isMapSlug(map)) return { error: "Выбери карту" };
  if (!isSide(side)) return { error: "Выбери сторону" };
  if (types.length === 0) return { error: NO_TYPE };

  // Название необязательно: если его не написали, соберём из карты и типа.
  const title =
    text(formData, "title") ||
    `${findMap(map)?.name ?? map} · ${reelTypeLabel(types[0])}`;

  await sortReel(id, {
    title,
    map,
    side,
    types,
    spot: text(formData, "spot"),
    notes: text(formData, "notes"),
  });

  revalidatePath("/", "layout");
  redirect("/inbox");
}

/** Отложить ролик: уезжает в конец очереди разбора, ничего не теряя. */
export async function postponeReelAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  if (!id) return;
  await postponeReel(id);
  revalidatePath("/inbox");
  redirect("/inbox");
}

export async function discardReelAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  if (!id) return;
  await deleteReel(id);
  revalidatePath("/", "layout");
  redirect("/inbox");
}

/**
 * Приём ссылки из системного «Поделиться». Два исхода: разложить сразу или
 * отложить в разбор — второе нужно, когда шаришь на ходу и думать некогда.
 */
export async function captureSharedAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const url = text(formData, "url");
  const author = text(formData, "author") || "Аноним";
  const later = text(formData, "mode") === "later";

  if (!url) return { error: "В присланном тексте не нашлось ссылки на ролик" };

  if (later) {
    await importReels([url], author, false);
    revalidatePath("/", "layout");
    redirect("/inbox");
  }

  const map = text(formData, "map");
  const side = text(formData, "side");
  const types = reelTypes(formData);

  if (!isMapSlug(map)) return { error: "Выбери карту" };
  if (!isSide(side)) return { error: "Выбери сторону" };
  if (types.length === 0) return { error: NO_TYPE };

  const id = await createReel({
    url,
    title: text(formData, "title") || `${findMap(map)?.name ?? map} · ${reelTypeLabel(types[0])}`,
    map,
    side,
    types,
    spot: text(formData, "spot"),
    notes: "",
    author,
  });

  revalidatePath("/", "layout");
  redirect(`/reels/${id}`);
}
