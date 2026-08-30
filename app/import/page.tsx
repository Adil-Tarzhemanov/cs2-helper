import { ImportForm } from "@/components/import-form";

export const metadata = { title: "Импорт из инстаграма" };

export default function ImportPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Импорт подборки</h1>
        <p className="mt-1 text-sm text-muted">
          Ссылки на ролики пачкой. Они лягут в «неразобранное», а разложить их по
          картам можно потом одним заходом.
        </p>
      </div>

      <details className="rounded-xl border border-border bg-surface p-4 text-sm">
        <summary className="cursor-pointer font-medium">
          Как выгрузить сохранённое из инстаграма
        </summary>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-4 text-muted">
          <li>
            В приложении: <span className="text-foreground">Профиль → меню → Центр аккаунтов →
            Ваша информация и разрешения → Скачать вашу информацию</span>.
          </li>
          <li>
            Запроси выгрузку по своему аккаунту, из типов данных выбери
            <span className="text-foreground"> «Сохранённое» (Saved posts)</span>, формат
            <span className="text-foreground"> JSON</span>.
          </li>
          <li>
            Инстаграм пришлёт архив на почту — обычно в течение нескольких часов.
            Распакуй его и найди файл <code className="text-foreground">saved_posts.json</code>.
          </li>
          <li>Выбери этот файл кнопкой ниже — ссылки подставятся сами.</li>
        </ol>
        <p className="mt-3 text-xs text-muted/80">
          Ждать выгрузку необязательно: можно открыть подборку, у каждого ролика нажать
          «Поделиться → Копировать ссылку» и вставлять их сюда по мере набора.
        </p>
      </details>

      <ImportForm />
    </div>
  );
}
