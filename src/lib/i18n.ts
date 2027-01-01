import { useEffect, useSyncExternalStore } from "react";
import { translations } from "./translations";
import { translationsExtra } from "./translations-extra";

const DICT: Record<string, readonly [string, string]> = (() => {
  const out: Record<string, readonly [string, string]> = { ...translations };
  for (const [k, v] of Object.entries(translationsExtra)) {
    const existing = out[k];
    if (!existing) {
      out[k] = v;
    } else if (!existing[1]?.trim() && v[1]?.trim()) {
      out[k] = [existing[0] || v[0], v[1]];
    }
  }
  return out;
})();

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
  const row = DICT[mr.trim()];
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

const DYNAMIC_PATTERNS: Array<{
  re: RegExp;
  en: (...m: string[]) => string;
  hi: (...m: string[]) => string;
}> = [
  {
    re: /^Free बेसिक प्लॅन\s*\(₹(\d[\d,]*)\)$/,
    en: (_, p) => `Free Basic Plan (₹${p})`,
    hi: (_, p) => `Free बेसिक प्लान (₹${p})`,
  },
  {
    re: /^मासिक PRO\s*\(₹(\d[\d,]*)\/महिना\)$/,
    en: (_, p) => `Monthly PRO (₹${p}/month)`,
    hi: (_, p) => `मासिक PRO (₹${p}/महीना)`,
  },
  {
    re: /^वार्षिक PRO\s*\(₹(\d[\d,]*)\/वर्ष\)$/,
    en: (_, p) => `Annual PRO (₹${p}/year)`,
    hi: (_, p) => `वार्षिक PRO (₹${p}/वर्ष)`,
  },
  {
    re: /^(\d[\d,]*)\s*दिवस बाकी$/,
    en: (_, n) => `${n} days left`,
    hi: (_, n) => `${n} दिन शेष`,
  },
  {
    re: /^(\d[\d,]*)\s*दिवस$/,
    en: (_, n) => `${n} days`,
    hi: (_, n) => `${n} दिन`,
  },
  {
    re: /^(\d[\d,]*)\s*पक्षी$/,
    en: (_, n) => `${n} birds`,
    hi: (_, n) => `${n} पक्षी`,
  },
  {
    re: /^(\d[\d,]*)\s*अंडी$/,
    en: (_, n) => `${n} eggs`,
    hi: (_, n) => `${n} अंडे`,
  },
  {
    re: /^(\d[\d,]*)\s*ग्रॅम$/,
    en: (_, n) => `${n} g`,
    hi: (_, n) => `${n} ग्राम`,
  },
  {
    re: /^बॅच:\s*(.+)$/,
    en: (_, v) => `Batches: ${v}`,
    hi: (_, v) => `बैच: ${v}`,
  },
  {
    re: /^बॅचेस:\s*(.+)$/,
    en: (_, v) => `Batches: ${v}`,
    hi: (_, v) => `बैच: ${v}`,
  },
  {
    re: /^सध्या उबवणीत:\s*(.+)$/,
    en: (_, v) => `Incubating: ${v}`,
    hi: (_, v) => `इनक्यूबेटर में: ${v}`,
  },
  {
    re: /^निव्वळ नफा:\s*(.+)$/,
    en: (_, v) => `Net profit: ${v}`,
    hi: (_, v) => `शुद्ध लाभ: ${v}`,
  },
  {
    re: /^खाद्य फक्त\s+(.+)\s+शिल्लक आहे\.?$/,
    en: (_, v) => `Only ${v} feed remaining.`,
    hi: (_, v) => `केवल ${v} चारा शेष है।`,
  },
  {
    re: /^सरासरी\s+(\d+(?:\.\d+)?)%\s+उत्पादन$/,
    en: (_, p) => `avg ${p}% lay rate`,
    hi: (_, p) => `औसत ${p}% उत्पादन`,
  },
  {
    re: /^(\d[\d,]*)\s*अंडी\s*·\s*सरासरी\s*(\d+(?:\.\d+)?)%\s*उत्पादन$/,
    en: (_, n, p) => `${n} eggs · avg ${p}% lay rate`,
    hi: (_, n, p) => `${n} अंडे · औसत ${p}% उत्पादन`,
  },
  {
    re: /^मार्गदर्शक डेमो — 6 पायऱ्यांत ॲप वापरायला शिका$/,
    en: () => "Guided Demo — learn the app in 6 steps",
    hi: () => "गाइडेड डेमो — 6 चरणों में ऐप सीखें",
  },
  {
    re: /^सर्वाधिक लोकप्रिय\s*\(Save ₹(\d[\d,]*)\)$/,
    en: (_, s) => `Most Popular (Save ₹${s})`,
    hi: (_, s) => `सबसे लोकप्रिय (Save ₹${s})`,
  },
  {
    re: /^₹(\d[\d,]*)\/महिना$/,
    en: (_, p) => `₹${p}/month`,
    hi: (_, p) => `₹${p}/महीना`,
  },
  {
    re: /^₹(\d[\d,]*)\/वर्ष$/,
    en: (_, p) => `₹${p}/year`,
    hi: (_, p) => `₹${p}/वर्ष`,
  },
  {
    re: /^ई-बुक खरेदी करा\s*\(₹(\d[\d,]*)\)$/,
    en: (_, p) => `Buy E-Book (₹${p})`,
    hi: (_, p) => `ई-बुक खरीदें (₹${p})`,
  },
  {
    re: /^पेमेंट करा\s*·\s*₹(\d[\d,]*)$/,
    en: (_, p) => `Pay now · ₹${p}`,
    hi: (_, p) => `भुगतान करें · ₹${p}`,
  },
  {
    re: /^PRO प्लॅन्स\s*\(₹(\d[\d,]*)\/महिना\s*·\s*₹(\d[\d,]*)\/वर्ष\)$/,
    en: (_, m, y) => `PRO Plans (₹${m}/month · ₹${y}/year)`,
    hi: (_, m, y) => `PRO प्लान्स (₹${m}/महीना · ₹${y}/वर्ष)`,
  },
  {
    re: /^गावरान कुक्कुटपालन गाईड\s*—\s*फक्त\s*₹(\d[\d,]*)$/,
    en: (_, p) => `Country Poultry Farming Guide — Just ₹${p}`,
    hi: (_, p) => `देसी मुर्गीपालन गाइड — केवल ₹${p}`,
  },
  {
    re: /^Free बेसिक प्लॅन\s*\(₹(\d[\d,]*)\)\s*सुरू आहे$/,
    en: (_, p) => `Free Basic Plan (₹${p}) is active`,
    hi: (_, p) => `Free बेसिक प्लान (₹${p}) चालू है`,
  },
  {
    re: /^Free बेसिक प्लॅन\s*\(₹(\d[\d,]*)\)\s*ने आत्ताच सुरू करा$/,
    en: (_, p) => `Start now with Free Basic Plan (₹${p})`,
    hi: (_, p) => `Free बेसिक प्लान (₹${p}) से अभी शुरू करें`,
  },
  {
    re: /^तुमचा\s*(वार्षिक|मासिक)\s*PRO प्लॅन संपला आहे\.\s*सध्या मोफत बेसिक सुरू आहे\.$/,
    en: (_, kind) =>
      `Your ${kind === "वार्षिक" ? "Annual" : "Monthly"} PRO plan has expired. Free Basic is currently active.`,
    hi: (_, kind) =>
      `आपका ${kind === "वार्षिक" ? "वार्षिक" : "मासिक"} PRO प्लान समाप्त हो गया है। अभी मुफ़्त बेसिक चालू है।`,
  },
  {
    re: /^सर्व नोंदी\s*\+91\s*(\d+)\s*वर सुरक्षित जतन$/,
    en: (_, num) => `All records safely saved on +91 ${num}`,
    hi: (_, num) => `सभी प्रविष्टियाँ +91 ${num} पर सुरक्षित सहेजी गईं`,
  },
  {
    re: /^तुमच्या\s*\+91\s*(\d+)\s*नंबरवर आपोआप बॅकअप होईल$/,
    en: (_, num) => `Automatically backed up to your +91 ${num} number`,
    hi: (_, num) => `आपके +91 ${num} नंबर पर अपने आप बैकअप होगा`,
  },
  {
    re: /^₹(\d[\d,]*)\/वर्ष वार्षिक PRO घेतल्यास स्मार्ट ट्रॅकरच्या सर्व PRO सुविधांसोबत हे ₹(\d[\d,]*)\s*चे मराठी ई-बुक पूर्णपणे मोफत मिळते\.$/,
    en: (_, y, e) =>
      `Get Annual PRO at ₹${y}/year and receive this ₹${e} Marathi E-Book completely free along with all Smart Tracker PRO features.`,
    hi: (_, y, e) =>
      `₹${y}/वर्ष का वार्षिक PRO लेने पर स्मार्ट ट्रैकर की सभी PRO सुविधाओं के साथ यह ₹${e} की मराठी ई-बुक बिल्कुल मुफ़्त मिलती है।`,
  },
  {
    re: /^अंदाजे दर:\s*(.+?)\s*\/\s*किलो$/,
    en: (_, r) => `Est. rate: ${r} / kg`,
    hi: (_, r) => `अनुमानित दर: ${r} / किलो`,
  },
];

function lookupExact(key: string, lang: Lang): string | null {
  const row = DICT[key];
  if (row) {
    const out = lang === "hi" ? row[1] || row[0] : row[0];
    if (out) return out;
  }
  for (const pat of DYNAMIC_PATTERNS) {
    const m = key.match(pat.re);
    if (m) return lang === "hi" ? pat.hi(...m) : pat.en(...m);
  }
  return null;
}

function lookup(text: string, lang: Lang): string | null {
  const key = text.trim();
  if (!key) return null;
  const direct = lookupExact(key, lang);
  if (direct) return text.replace(key, direct);

  // Handle leading/trailing bullet separator (e.g. "· बदला", "· उशीर", "पक्षी ·", "· उधारी बाकी:")
  const leadBullet = key.match(/^(·\s*)(.+)$/);
  if (leadBullet) {
    const inner = lookupExact(leadBullet[2], lang);
    if (inner) return text.replace(key, `${leadBullet[1]}${inner}`);
    if (leadBullet[2].endsWith(":")) {
      const bare = leadBullet[2].slice(0, -1).trim();
      const innerBare = lookupExact(bare, lang);
      if (innerBare) return text.replace(key, `${leadBullet[1]}${innerBare}:`);
    }
  }
  const trailBullet = key.match(/^(.+?)(\s*·)$/);
  if (trailBullet) {
    const inner = lookupExact(trailBullet[1].trim(), lang);
    if (inner) return text.replace(key, `${inner}${trailBullet[2]}`);
  }
  if (key.endsWith(":")) {
    const bare = key.slice(0, -1).trim();
    const innerBare = lookupExact(bare, lang);
    if (innerBare) return text.replace(key, `${innerBare}:`);
  }

  // Handle compound "A · B" phrases when each known part translates cleanly
  if (key.includes(" · ")) {
    const parts = key.split(" · ");
    let changed = false;
    const mapped = parts.map((p) => {
      const trimmed = p.trim();
      const trPart = lookupExact(trimmed, lang);
      if (trPart) {
        changed = true;
        return trPart;
      }
      if (trimmed.endsWith(":")) {
        const bare = trimmed.slice(0, -1).trim();
        const trBare = lookupExact(bare, lang);
        if (trBare) {
          changed = true;
          return `${trBare}:`;
        }
      }
      return p;
    });
    if (changed) return text.replace(key, mapped.join(" · "));
  }

  return null;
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
