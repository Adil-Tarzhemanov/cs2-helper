import Link from "next/link";
import { PlayerBadge } from "./player-name";
import { TopNav } from "./bottom-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-md bg-accent text-sm font-black text-background">
            П
          </span>
          <span className="text-base font-semibold tracking-tight">Плейбук</span>
        </Link>
        <TopNav />
        <div className="ml-auto">
          <PlayerBadge />
        </div>
      </div>
    </header>
  );
}
