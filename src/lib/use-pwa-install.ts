import { useCallback, useEffect, useState } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "gavranfarm:pwa-banner-dismissed-at";
const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

let earlyDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<(event: BeforeInstallPromptEvent | null) => void>();

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e: Event) => {
    e.preventDefault();
    earlyDeferredPrompt = e as BeforeInstallPromptEvent;
    promptListeners.forEach((cb) => cb(earlyDeferredPrompt));
  });
  window.addEventListener("appinstalled", () => {
    earlyDeferredPrompt = null;
    promptListeners.forEach((cb) => cb(null));
  });
}

function isEmbeddedIframe(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua) && !("MSStream" in window);
}

function isBannerDismissedRecently(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => earlyDeferredPrompt,
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [inIframe, setInIframe] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIsInstalled(isStandaloneMode());
    setIsIOS(detectIOS());
    setInIframe(isEmbeddedIframe());
    setBannerDismissed(isBannerDismissedRecently());
    setDeferredPrompt(earlyDeferredPrompt);
    setReady(true);

    const onPromptChange = (ev: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(ev);
    };
    promptListeners.add(onPromptChange);

    const handleAppInstalled = () => {
      earlyDeferredPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      setBannerDismissed(true);
    };

    const mql = window.matchMedia("(display-mode: standalone)");
    const handleDisplayChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        earlyDeferredPrompt = null;
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    };

    window.addEventListener("appinstalled", handleAppInstalled);
    mql.addEventListener?.("change", handleDisplayChange);

    return () => {
      promptListeners.delete(onPromptChange);
      window.removeEventListener("appinstalled", handleAppInstalled);
      mql.removeEventListener?.("change", handleDisplayChange);
    };
  }, []);

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  }, []);

  const triggerInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "guide"> => {
    const promptEvent = deferredPrompt ?? earlyDeferredPrompt;
    if (!promptEvent) return "guide";
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      earlyDeferredPrompt = null;
      setDeferredPrompt(null);
      if (outcome === "accepted") {
        setIsInstalled(true);
        setBannerDismissed(true);
        return "accepted";
      }
      return "dismissed";
    } catch {
      return "guide";
    }
  }, [deferredPrompt]);

  return {
    ready,
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    inIframe,
    bannerDismissed,
    dismissBanner,
    triggerInstall,
  };
}

export function useOnlineStatus(): boolean {
  // Always start online so SSR HTML matches initial client hydration.
  // Node 22 defines globalThis.navigator with onLine === undefined (falsy).
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (typeof navigator.onLine === "boolean") {
      setIsOnline(navigator.onLine);
    }
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  return isOnline;
}
