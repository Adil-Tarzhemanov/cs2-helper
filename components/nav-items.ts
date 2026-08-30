export const NAV_ITEMS = [
  { href: "/", label: "Карты", icon: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15" },
  { href: "/reels", label: "Видео", icon: "M4 5h16v14H4z M10 9l5 3-5 3z" },
  { href: "/tactics", label: "Тактики", icon: "M4 5h16 M4 12h10 M4 19h7" },
  { href: "/add", label: "Добавить", icon: "M12 5v14 M5 12h14" },
] as const;

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
