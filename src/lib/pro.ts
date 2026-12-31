import { useSyncExternalStore } from "react";
import { PURCHASES, type ProPlanType, type PurchaseKind, type UserPlanTier } from "./plans";

export const PRO_STORAGE_KEY = "gavranfarm:pro-status";
export const USER_PLAN_STORAGE_KEY = "gavranfarm:user-plan";
export const DEFAULT_USER_PLAN: UserPlanTier = "free";
export const DEVICE_ID_STORAGE_KEY = "gavranfarm:device-id";
export const MOBILE_STORAGE_KEY = "gavranfarm:mobile-number";
export const PENDING_PAYMENT_STORAGE_KEY = "gavranfarm:pending-payment";
const DAY_MS = 24 * 60 * 60 * 1000;
const PENDING_PAYMENT_TTL_MS = 30 * 60 * 1000;

export type ProStatus = {
  isPro: boolean;
  planType: ProPlanType | null;
  unlockedAt: string | null;
  expiresAt: string | null;
  isExpired: boolean;
  daysRemaining: number | null;
  verifiedByServer: boolean;
  mobileNumber: string | null;
  hasEbook: boolean;
  deviceLocked: boolean;
};

export type PendingPayment = {
  mobileNumber: string;
  plan: PurchaseKind;
  startedAt: number;
};

type StoredProPayload = {
  isPro?: unknown;
  planType?: unknown;
  unlockedAt?: unknown;
  expiresAt?: unknown;
  verifiedByServer?: unknown;
  mobileNumber?: unknown;
  hasEbook?: unknown;
  deviceLocked?: unknown;
};

const DEFAULT_PRO_STATUS: ProStatus = {
  isPro: false,
  planType: null,
  unlockedAt: null,
  expiresAt: null,
  isExpired: false,
  daysRemaining: null,
  verifiedByServer: false,
  mobileNumber: null,
  hasEbook: false,
  deviceLocked: false,
};

const ADMIN_PRO_STATUS: ProStatus = {
  isPro: true,
  planType: "annual",
  unlockedAt: null,
  expiresAt: null,
  isExpired: false,
  daysRemaining: null,
  verifiedByServer: true,
  mobileNumber: null,
  hasEbook: true,
  deviceLocked: false,
};

let currentStatus: ProStatus = DEFAULT_PRO_STATUS;
let adminAccess = false;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function isValidPlanType(value: unknown): value is ProPlanType {
  return value === "monthly" || value === "annual";
}

export function normalizeIndianMobile(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  const digits = raw.replace(/\D/g, "");
  let normalized = digits;
  if (digits.length === 12 && digits.startsWith("91")) {
    normalized = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    normalized = digits.slice(1);
  }
  return /^[6-9]\d{9}$/.test(normalized) ? normalized : null;
}

function createRandomDeviceId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.length >= 8 && existing.length <= 128) {
      return existing;
    }
    const created = createRandomDeviceId();
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return createRandomDeviceId();
  }
}

export function getStoredMobileNumber(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeIndianMobile(window.localStorage.getItem(MOBILE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function setStoredMobileNumber(raw: string): string | null {
  const clean = normalizeIndianMobile(raw);
  if (!clean || typeof window === "undefined") return clean;
  try {
    window.localStorage.setItem(MOBILE_STORAGE_KEY, clean);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return clean;
}

export function setPendingPayment(mobileRaw: string, plan: PurchaseKind): PendingPayment | null {
  const mobileNumber = setStoredMobileNumber(mobileRaw);
  if (!mobileNumber) return null;
  const payload: PendingPayment = { mobileNumber, plan, startedAt: Date.now() };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PENDING_PAYMENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
  return payload;
}

export function getPendingPayment(nowMs = Date.now()): PendingPayment | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_PAYMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingPayment> | null;
    const mobileNumber = normalizeIndianMobile(parsed?.mobileNumber);
    const plan = parsed?.plan;
    const startedAt = typeof parsed?.startedAt === "number" ? parsed.startedAt : 0;
    if (
      !mobileNumber ||
      (plan !== "monthly" && plan !== "annual" && plan !== "ebook") ||
      !startedAt ||
      nowMs - startedAt > PENDING_PAYMENT_TTL_MS
    ) {
      window.localStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
      return null;
    }
    return { mobileNumber, plan, startedAt };
  } catch {
    return null;
  }
}

export function clearPendingPayment() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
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
  if (!raw) return DEFAULT_PRO_STATUS;

  const mobileNumber =
    typeof raw.mobileNumber === "string" ? normalizeIndianMobile(raw.mobileNumber) : null;
  const hasEbook = raw.hasEbook === true;
  const deviceLocked = raw.deviceLocked === true;

  if (deviceLocked) {
    return {
      ...DEFAULT_PRO_STATUS,
      mobileNumber,
      hasEbook,
      deviceLocked: true,
    };
  }

  if (raw.isPro !== true || !isValidPlanType(raw.planType)) {
    return {
      ...DEFAULT_PRO_STATUS,
      mobileNumber,
      hasEbook,
    };
  }

  const unlockedAt = typeof raw.unlockedAt === "string" ? raw.unlockedAt : null;
  const computedExpiry = unlockedAt ? computeProExpiry(raw.planType, unlockedAt) : null;
  const rawExpiry =
    typeof raw.expiresAt === "string" && Number.isFinite(Date.parse(raw.expiresAt))
      ? raw.expiresAt
      : null;
  const expiresAt = rawExpiry ?? computedExpiry;

  if (!expiresAt) {
    return {
      ...DEFAULT_PRO_STATUS,
      mobileNumber,
      hasEbook,
    };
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
      mobileNumber,
      hasEbook,
      deviceLocked: false,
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
    mobileNumber,
    hasEbook: hasEbook || raw.planType === "annual",
    deviceLocked: false,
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
    a.verifiedByServer === b.verifiedByServer &&
    a.mobileNumber === b.mobileNumber &&
    a.hasEbook === b.hasEbook &&
    a.deviceLocked === b.deviceLocked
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
          mobileNumber: status.mobileNumber,
          hasEbook: status.hasEbook,
          deviceLocked: status.deviceLocked,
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
  mobileNumber?: string | null;
  hasEbook?: boolean;
}): ProStatus {
  const prev = getProStatusSnapshot();
  const mobileNumber = input.mobileNumber
    ? setStoredMobileNumber(input.mobileNumber)
    : (prev.mobileNumber ?? getStoredMobileNumber());
  const status = evaluateProStatus({
    isPro: true,
    planType: input.planType,
    unlockedAt: input.unlockedAt,
    expiresAt: input.expiresAt,
    verifiedByServer: true,
    mobileNumber,
    hasEbook: input.hasEbook === true || input.planType === "annual" || prev.hasEbook,
    deviceLocked: false,
  });
  persistProStatus(status);
  return status;
}

export function applyEbookAccess(mobileNumber?: string | null): ProStatus {
  const prev = getProStatusSnapshot();
  const cleanMobile = mobileNumber
    ? setStoredMobileNumber(mobileNumber)
    : (prev.mobileNumber ?? getStoredMobileNumber());
  const status: ProStatus = {
    ...prev,
    mobileNumber: cleanMobile,
    hasEbook: true,
    verifiedByServer: true,
  };
  persistProStatus(status);
  return status;
}

export function markDeviceLocked(mobileNumber?: string | null): ProStatus {
  const prev = getProStatusSnapshot();
  const cleanMobile = mobileNumber
    ? (normalizeIndianMobile(mobileNumber) ?? prev.mobileNumber)
    : prev.mobileNumber;
  const status: ProStatus = {
    ...DEFAULT_PRO_STATUS,
    mobileNumber: cleanMobile,
    hasEbook: false,
    deviceLocked: true,
  };
  persistProStatus(status);
  return status;
}

export function isProActive(status: ProStatus): boolean {
  return status.isPro && !status.isExpired && !status.deviceLocked;
}

export function getEffectivePlan(status: ProStatus): UserPlanTier {
  if (isProActive(status) && status.planType) {
    return status.planType;
  }
  return DEFAULT_USER_PLAN;
}

export function ensureDefaultFreePlan(): UserPlanTier {
  const effective = getEffectivePlan(getProStatusSnapshot());
  if (typeof window !== "undefined") {
    try {
      const existing = window.localStorage.getItem(USER_PLAN_STORAGE_KEY);
      if (effective !== "free") {
        window.localStorage.setItem(USER_PLAN_STORAGE_KEY, effective);
      } else if (existing !== "free") {
        window.localStorage.setItem(USER_PLAN_STORAGE_KEY, DEFAULT_USER_PLAN);
      }
    } catch {
      // Ignore storage errors
    }
  }
  return effective;
}

export function isAnnualProActive(status: ProStatus): boolean {
  return status.isPro && !status.isExpired && !status.deviceLocked && status.planType === "annual";
}

export function hasEbookAccess(status: ProStatus): boolean {
  return !status.deviceLocked && (status.hasEbook || isAnnualProActive(status));
}

export function setAdminAccess(active: boolean) {
  if (adminAccess === active) return;
  adminAccess = active;
  notify();
}

export function isAdminAccessActive(): boolean {
  return adminAccess;
}

export function clearProStatusForTests() {
  currentStatus = DEFAULT_PRO_STATUS;
  adminAccess = false;
  hydrated = false;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PRO_STORAGE_KEY);
      window.localStorage.removeItem(USER_PLAN_STORAGE_KEY);
      window.localStorage.removeItem(DEVICE_ID_STORAGE_KEY);
      window.localStorage.removeItem(MOBILE_STORAGE_KEY);
      window.localStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  notify();
}

export function getProStatusSnapshot(): ProStatus {
  return adminAccess ? ADMIN_PRO_STATUS : currentStatus;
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

export function useUserPlan(): UserPlanTier {
  const status = useProStatus();
  return getEffectivePlan(status);
}

export function useProHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => hydrated, () => false);
}

export function useIsAdmin(): boolean {
  return useSyncExternalStore(subscribe, () => adminAccess, () => false);
}
