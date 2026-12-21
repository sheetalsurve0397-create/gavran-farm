import { useSyncExternalStore } from "react";
import { PRO_UNLOCK_CODES, PURCHASES, type ProPlanType } from "./plans";

export const PRO_STORAGE_KEY = "gavranfarm:pro-status";
const DAY_MS = 24 * 60 * 60 * 1000;

export type ProStatus = {
  isPro: boolean;
  planType: ProPlanType | null;
  unlockedAt: string | null;
  expiresAt: string | null;
  isExpired: boolean;
  daysRemaining: number | null;
  verifiedByServer: boolean;
};

type StoredProPayload = {
  isPro?: unknown;
  planType?: unknown;
  unlockedAt?: unknown;
  expiresAt?: unknown;
  verifiedByServer?: unknown;
};

const DEFAULT_PRO_STATUS: ProStatus = {
  isPro: false,
  planType: null,
  unlockedAt: null,
  expiresAt: null,
  isExpired: false,
  daysRemaining: null,
  verifiedByServer: false,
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

export function getPlanDurationDays(planType: ProPlanType): number {
  return planType === "annual" ? PURCHASES.yearly.durationDays : PURCHASES.monthly.durationDays;
}

export function computeProExpiry(planType: ProPlanType, unlockedAtIso: string): string | null {
  const startMs = Date.parse(unlockedAtIso);
  if (!Number.isFinite(startMs)) return null;
  return new Date(startMs + getPlanDurationDays(planType) * DAY_MS).toISOString();
}

export function evaluateProStatus(raw: StoredProPayload | null, nowMs = Date.now()): ProStatus {
  if (!raw || raw.isPro !== true || !isValidPlanType(raw.planType)) {
    return DEFAULT_PRO_STATUS;
  }

  const unlockedAt = typeof raw.unlockedAt === "string" ? raw.unlockedAt : null;
  const computedExpiry = unlockedAt ? computeProExpiry(raw.planType, unlockedAt) : null;
  const rawExpiry =
    typeof raw.expiresAt === "string" && Number.isFinite(Date.parse(raw.expiresAt))
      ? raw.expiresAt
      : null;
  const expiresAt = rawExpiry ?? computedExpiry;

  if (!expiresAt) {
    return DEFAULT_PRO_STATUS;
  }

  const expiryMs = Date.parse(expiresAt);
  const diffMs = expiryMs - nowMs;
  const verifiedByServer = raw.verifiedByServer === true;

  if (diffMs <= 0) {
    return {
      isPro: false,
      planType: raw.planType,
      unlockedAt,
      expiresAt,
      isExpired: true,
      daysRemaining: 0,
      verifiedByServer,
    };
  }

  return {
    isPro: true,
    planType: raw.planType,
    unlockedAt,
    expiresAt,
    isExpired: false,
    daysRemaining: Math.max(1, Math.ceil(diffMs / DAY_MS)),
    verifiedByServer,
  };
}

export function readStoredProStatus(nowMs = Date.now()): ProStatus {
  if (typeof window === "undefined") return DEFAULT_PRO_STATUS;
  try {
    const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return DEFAULT_PRO_STATUS;
    const parsed = JSON.parse(raw) as StoredProPayload | null;
    return evaluateProStatus(parsed, nowMs);
  } catch {
    return DEFAULT_PRO_STATUS;
  }
}

function statusesEqual(a: ProStatus, b: ProStatus): boolean {
  return (
    a.isPro === b.isPro &&
    a.planType === b.planType &&
    a.unlockedAt === b.unlockedAt &&
    a.expiresAt === b.expiresAt &&
    a.isExpired === b.isExpired &&
    a.daysRemaining === b.daysRemaining &&
    a.verifiedByServer === b.verifiedByServer
  );
}

function persistProStatus(status: ProStatus) {
  currentStatus = status;
  hydrated = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        PRO_STORAGE_KEY,
        JSON.stringify({
          isPro: status.isPro || status.isExpired,
          planType: status.planType,
          unlockedAt: status.unlockedAt,
          expiresAt: status.expiresAt,
          verifiedByServer: status.verifiedByServer,
        }),
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  notify();
}

export function hydrateProStatus(nowMs = Date.now()): ProStatus {
  if (typeof window === "undefined") return DEFAULT_PRO_STATUS;
  const stored = readStoredProStatus(nowMs);
  if (!hydrated || !statusesEqual(stored, currentStatus)) {
    currentStatus = stored;
    hydrated = true;
    notify();
  }
  return currentStatus;
}

export function applyVerifiedProStatus(input: {
  planType: ProPlanType;
  unlockedAt: string;
  expiresAt: string;
}): ProStatus {
  const status = evaluateProStatus({
    isPro: true,
    planType: input.planType,
    unlockedAt: input.unlockedAt,
    expiresAt: input.expiresAt,
    verifiedByServer: true,
  });
  persistProStatus(status);
  return status;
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

export function checkAndApplyProUnlock(nowMs = Date.now()): ProStatus | null {
  if (typeof window === "undefined") return null;
  const planType = resolveUnlockParam(window.location.search);
  if (!planType) return null;

  const unlockedAt = new Date(nowMs).toISOString();
  const expiresAt = computeProExpiry(planType, unlockedAt);
  const status = evaluateProStatus(
    {
      isPro: true,
      planType,
      unlockedAt,
      expiresAt,
      verifiedByServer: false,
    },
    nowMs,
  );

  persistProStatus(status);
  window.history.replaceState({}, document.title, window.location.pathname);
  return status;
}

export function isAnnualProActive(status: ProStatus): boolean {
  return status.isPro && !status.isExpired && status.planType === "annual";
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

export function useProHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => hydrated, () => false);
}
