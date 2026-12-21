import { useSyncExternalStore } from "react";
import { PRO_UNLOCK_CODES, type ProPlanType } from "./plans";

export const PRO_STORAGE_KEY = "gavranfarm:pro-status";

export type ProStatus = {
  isPro: boolean;
  planType: ProPlanType | null;
  unlockedAt: string | null;
};

const DEFAULT_PRO_STATUS: ProStatus = {
  isPro: false,
  planType: null,
  unlockedAt: null,
};

let currentStatus: ProStatus = DEFAULT_PRO_STATUS;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function isValidPlanType(value: unknown): value is ProPlanType {
  return value === "monthly" || value === "annual";
}

export function readStoredProStatus(): ProStatus {
  if (typeof window === "undefined") return DEFAULT_PRO_STATUS;
  try {
    const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return DEFAULT_PRO_STATUS;
    const parsed = JSON.parse(raw) as Partial<ProStatus> | null;
    if (!parsed || parsed.isPro !== true || !isValidPlanType(parsed.planType)) {
      return DEFAULT_PRO_STATUS;
    }
    return {
      isPro: true,
      planType: parsed.planType,
      unlockedAt: typeof parsed.unlockedAt === "string" ? parsed.unlockedAt : null,
    };
  } catch {
    return DEFAULT_PRO_STATUS;
  }
}

function persistProStatus(status: ProStatus) {
  currentStatus = status;
  hydrated = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(status));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  notify();
}

export function hydrateProStatus(): ProStatus {
  if (typeof window === "undefined") return DEFAULT_PRO_STATUS;
  const stored = readStoredProStatus();
  if (
    !hydrated ||
    stored.isPro !== currentStatus.isPro ||
    stored.planType !== currentStatus.planType ||
    stored.unlockedAt !== currentStatus.unlockedAt
  ) {
    currentStatus = stored;
    hydrated = true;
    notify();
  }
  return currentStatus;
}

export function resolveUnlockParam(search: string): ProPlanType | null {
  if (!search) return null;
  const params = new URLSearchParams(search);
  const code = params.get("unlock")?.trim();
  if (!code) return null;
  if (Object.prototype.hasOwnProperty.call(PRO_UNLOCK_CODES, code)) {
    return PRO_UNLOCK_CODES[code as keyof typeof PRO_UNLOCK_CODES];
  }
  return null;
}

export function checkAndApplyProUnlock(): ProStatus | null {
  if (typeof window === "undefined") return null;
  const planType = resolveUnlockParam(window.location.search);
  if (!planType) return null;

  const status: ProStatus = {
    isPro: true,
    planType,
    unlockedAt: new Date().toISOString(),
  };

  persistProStatus(status);
  window.history.replaceState({}, document.title, window.location.pathname);
  return status;
}

export function clearProStatusForTests() {
  currentStatus = DEFAULT_PRO_STATUS;
  hydrated = false;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PRO_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  notify();
}

export function getProStatusSnapshot(): ProStatus {
  return currentStatus;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === PRO_STORAGE_KEY || event.key === null) {
      hydrateProStatus();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProStatus(): ProStatus {
  return useSyncExternalStore(subscribe, getProStatusSnapshot, () => DEFAULT_PRO_STATUS);
}
