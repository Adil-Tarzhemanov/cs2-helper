"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false во время серверного рендера и гидратации, true после.
 * Нужно там, где UI зависит от localStorage — до гидратации его читать нельзя.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
