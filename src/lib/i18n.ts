import { useEffect, useSyncExternalStore } from "react";
import { translations } from "./translations";

/** Marathi by default, or Hindi / English. Saved on this device. */
export type Lang = "mr" | "hi" | "en";
export const LANGS: { id: Lang; label: string }[] = [
  { id: "mr", label: "मरा" },
  { id: "hi", label: "हिं" },
  { id: "en", label: "EN" },
];

const KEY = "gavranfarm:lang";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "en" ? "en" : v === "hi" ? "hi" : "mr";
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
    // storage blocked: the switch still works for this visit
  }
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

export function getLang(): Lang {
  return typeof window === "undefined" ? "mr" : read();
}

/** "mr" during SSR so markup matches; the saved choice applies after hydration */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "mr");
}

/** Translate a Marathi interface string through the dictionary. */
export function tr(mr: string, lang: Lang, en?: string, hi?: string): string {
  if (lang === "mr") return mr;
  const row = translations[mr.trim()];
  if (lang === "hi") return hi ?? (row?.[1] || undefined) ?? mr;
  return en ?? row?.[0] ?? mr;
}

export type T = (mr: string, en: string, hi?: string) => string;

export function useT(): T {
  const lang = useLang();
  return (mr, en, hi) => tr(mr, lang, en, hi);
}

/** Leaf-page effects run only after that page's server markup has hydrated. */
export function useTranslationReady() {
  useEffect(() => {
    document.dispatchEvent(new Event("gavranfarm:translation-ready"));
  }, []);
}

/* ---------- Whole-page translation of Marathi interface text ---------- */

const originals = new WeakMap<Node, string>();
const lastText = new WeakMap<Node, string>();
const attrOriginals = new WeakMap<Element, Record<string, string>>();
const ATTRS = ["placeholder", "aria-label", "title"];

function lookup(text: string, lang: Lang): string | null {
  const key = text.trim();
  if (!key) return null;
  const row = translations[key];
  if (!row) return null;
  const out = lang === "hi" ? row[1] || row[0] : row[0];
  if (!out) return null;
  return text.replace(key, out);
}

function isUserField(n: Node): boolean {
  const el = n.parentElement;
  return !!el?.closest("input,textarea,select,[data-no-translate],script,style");
}

function translateText(n: Text, lang: Lang) {
  if (isUserField(n)) return;
  const cur = n.nodeValue ?? "";
  if (lastText.get(n) !== cur || !originals.has(n)) originals.set(n, cur);
  const orig = originals.get(n) ?? cur;
  const next = lang === "mr" ? orig : (lookup(orig, lang) ?? orig);
  if (next !== cur) n.nodeValue = next;
  lastText.set(n, next);
}

function translateAttrs(el: Element, lang: Lang) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v == null) continue;
    const saved = attrOriginals.get(el) ?? {};
    const last = saved[`_${a}`];
    if (last !== v) saved[a] = v;
    const orig = saved[a] ?? v;
    const next = lang === "mr" ? orig : (lookup(orig, lang) ?? orig);
    saved[`_${a}`] = next;
    attrOriginals.set(el, saved);
    if (next !== v) el.setAttribute(a, next);
  }
}

/** Starts translating the page; call from useEffect. Returns a stop function. */
export function startDomTranslation(): () => void {
  let lang = read();
  let busy = false;
  const walk = (root: Node) => {
    if (root.nodeType === Node.TEXT_NODE) return translateText(root as Text, lang);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    translateAttrs(root as Element, lang);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n: Node | null = w.nextNode();
    while (n) {
      if (n.nodeType === Node.TEXT_NODE) translateText(n as Text, lang);
      else translateAttrs(n as Element, lang);
      n = w.nextNode();
    }
  };
  const run = (fn: () => void) => {
    busy = true;
    fn();
    obs.takeRecords();
    busy = false;
  };
  const obs = new MutationObserver((records) => {
    if (busy) return;
    run(() => {
      for (const r of records) {
        if (r.type === "characterData") translateText(r.target as Text, lang);
        else if (r.type === "attributes") translateAttrs(r.target as Element, lang);
        else r.addedNodes.forEach(walk);
      }
    });
  });
  obs.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  run(() => walk(document.body));
  const onLang = () => {
    lang = read();
    run(() => walk(document.body));
  };
  listeners.add(onLang);
  return () => {
    obs.disconnect();
    listeners.delete(onLang);
  };
}
