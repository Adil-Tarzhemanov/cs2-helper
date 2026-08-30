"use client";

import { useEffect } from "react";

/**
 * В дев-режиме воркер не регистрируем: он кэширует статику и ломает
 * горячую перезагрузку. Установка на телефон всё равно возможна только
 * с боевого адреса по https.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      void navigator.serviceWorker.register("/sw.js").catch(() => {
        // Регистрация не удалась — приложение просто работает как обычный сайт.
      });
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
