import { useSyncExternalStore } from "react";

/** App language: Marathi by default, English on request. Saved on this device. */
export type Lang = "mr" | "en";

const KEY = "gavranfarm:lang";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    return window.localStorage.getItem(KEY) === "en" ? "en" : "mr";
  } catch {
    return "mr";
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setLang(lang: Lang) {
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // storage blocked: the switch still works for this visit via listeners below
  }
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

/** "mr" during SSR so markup matches; the saved choice applies after hydration */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "mr");
}

/** Pick the text for the current language: t("मराठी", "English") */
export type T = (mr: string, en: string) => string;

export function useT(): T {
  const lang = useLang();
  return (mr, en) => (lang === "en" ? en : mr);
}
