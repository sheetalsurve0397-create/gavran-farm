import { useSyncExternalStore } from "react";

export type ThemeMode = "mix" | "light" | "dark";

export const THEME_STORAGE_KEY = "gavranfarm:theme";
export const SIDEBAR_MINI_KEY = "gavranfarm:sidebar-mini";

export const THEMES: {
  id: ThemeMode;
  label: string;
  desc: string;
  swatchChrome: string;
  swatchCanvas: string;
  swatchAccent: string;
  themeColor: string;
}[] = [
  {
    id: "mix",
    label: "मिक्स",
    desc: "गडद टील साइडबार + क्रीम पान",
    swatchChrome: "#0A2F2B",
    swatchCanvas: "#FBF6EA",
    swatchAccent: "#E9A23B",
    themeColor: "#0A2F2B",
  },
  {
    id: "light",
    label: "लाइट",
    desc: "दिवसा उजेडात वाचण्यासाठी स्वच्छ",
    swatchChrome: "#FFFDF7",
    swatchCanvas: "#FBF6EA",
    swatchAccent: "#0A2F2B",
    themeColor: "#FFFDF7",
  },
  {
    id: "dark",
    label: "डार्क",
    desc: "रात्री डोळ्यांना आरामदायी डार्क",
    swatchChrome: "#081E1A",
    swatchCanvas: "#071815",
    swatchAccent: "#F2BC57",
    themeColor: "#071815",
  },
];

const listeners = new Set<() => void>();
const sidebarListeners = new Set<() => void>();

function normalizeTheme(v: string | null | undefined): ThemeMode {
  return v === "light" || v === "dark" ? v : "mix";
}

function readTheme(): ThemeMode {
  if (typeof window === "undefined") return "mix";
  try {
    return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "mix";
  }
}

function readSidebarMini(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_MINI_KEY) === "1";
  } catch {
    return false;
  }
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const info = THEMES.find((t) => t.id === theme) ?? THEMES[0];
    meta.setAttribute("content", info.themeColor);
  }
}

export function setTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors in private mode
  }
  applyTheme(theme);
  listeners.forEach((fn) => fn());
}

export function useTheme(): ThemeMode {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    readTheme,
    () => "mix",
  );
}

export function setSidebarMini(mini: boolean): void {
  try {
    window.localStorage.setItem(SIDEBAR_MINI_KEY, mini ? "1" : "0");
  } catch {
    // ignore storage errors
  }
  sidebarListeners.forEach((fn) => fn());
}

export function useSidebarMini(): boolean {
  return useSyncExternalStore(
    (cb) => {
      sidebarListeners.add(cb);
      return () => {
        sidebarListeners.delete(cb);
      };
    },
    readSidebarMini,
    () => false,
  );
}

/**
 * Synchronous bootstrap snippet run in <head> before hydration to prevent theme flicker.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark')t='mix';var r=document.documentElement;r.setAttribute('data-theme',t);if(t==='dark')r.classList.add('dark');else r.classList.remove('dark');}catch(e){}})();`;
