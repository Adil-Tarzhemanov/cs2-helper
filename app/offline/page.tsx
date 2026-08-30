export const metadata = { title: "Нет сети" };

export default function OfflinePage() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-xl font-bold tracking-tight">Нет сети</h1>
      <p className="max-w-xs text-sm text-muted">
        Страницы, которые ты уже открывал, доступны и без интернета. Видео —
        только онлайн: они лежат на своих площадках.
      </p>
    </div>
  );
}
