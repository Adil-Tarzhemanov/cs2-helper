import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Плейбук CS2",
    short_name: "Плейбук",
    description: "Раскладки, сетапы и тактики для CS2 — для своих.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0d10",
    theme_color: "#0b0d10",
    lang: "ru",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Ради этого всё и затевалось: установленное приложение появляется
    // в системном «Поделиться», а ссылка на ролик прилетает на /share.
    // Инстаграм кладёт ссылку в text, а не в url, поэтому принимаем оба поля.
    share_target: {
      action: "/share",
      method: "GET",
      params: { title: "title", text: "text", url: "url" },
    },
    shortcuts: [
      { name: "Разобрать неразобранное", short_name: "Разбор", url: "/inbox" },
      { name: "Импорт ссылок", short_name: "Импорт", url: "/import" },
      { name: "Тактики", short_name: "Тактики", url: "/tactics" },
    ],
  };
}
