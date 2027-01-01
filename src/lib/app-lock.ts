import { useSyncExternalStore } from "react";

export type AutoLockMode = "immediate" | "1m" | "5m" | "15m" | "manual";

export interface AppLockConfig {
  enabled: boolean;
  pinHash: string;
  pinSalt: string;
  pinLength: 4 | 6;
  biometricEnabled: boolean;
  biometricCredentialId: string | null;
  autoLock: AutoLockMode;
  failedAttempts: number;
  lockoutUntil: number | null;
  updatedAt: number;
}

const STORAGE_KEY = "gavranfarm:app-lock:v1";
const UNLOCKED_KEY = "gavranfarm:app-lock:session-unlocked";
const HIDDEN_AT_KEY = "gavranfarm:app-lock:hidden-at";

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 30_000;

const PROTECTED_PREFIXES = [
  "/app",
  "/entry",
  "/accounts",
  "/batches",
  "/credits",
  "/feed-health",
  "/monthly",
  "/more",
  "/reports",
  "/suppliers",
  "/tasks",
  "/lab",
  "/owner",
];

const DEFAULT_CONFIG: AppLockConfig = {
  enabled: false,
  pinHash: "",
  pinSalt: "",
  pinLength: 4,
  biometricEnabled: false,
  biometricCredentialId: null,
  autoLock: "manual",
  failedAttempts: 0,
  lockoutUntil: null,
  updatedAt: 0,
};

export function isProtectedPath(pathname: string): boolean {
  if (!pathname) return false;
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const buffer = new ArrayBuffer(binary.length);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(length);
  const out = new Uint8Array(buffer);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(out);
    return out;
  }
  for (let i = 0; i < length; i += 1) {
    out[i] = Math.floor(Math.random() * 256);
  }
  return out;
}

export function generateSalt(): string {
  return bytesToBase64Url(randomBytes(16));
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const payload = `gavranfarm-lock:v1:${salt}:${pin}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return bytesToBase64Url(new Uint8Array(digest));
  }
  // Fallback deterministic mixing only if Web Crypto subtle is unavailable (e.g. insecure LAN HTTP)
  let h1 = 0xdeadbeef ^ payload.length;
  let h2 = 0x41c6ce57 ^ payload.length;
  for (let i = 0; i < payload.length; i += 1) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb_${(h2 >>> 0).toString(16)}_${(h1 >>> 0).toString(16)}`;
}

export function isValidPinFormat(pin: string, length?: 4 | 6): boolean {
  if (!/^\d+$/.test(pin)) return false;
  if (length) return pin.length === length;
  return pin.length === 4 || pin.length === 6;
}

function readConfig(): AppLockConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AppLockConfig>;
    if (!parsed || typeof parsed !== "object") return DEFAULT_CONFIG;
    const autoLock: AutoLockMode =
      parsed.autoLock === "immediate" ||
      parsed.autoLock === "1m" ||
      parsed.autoLock === "5m" ||
      parsed.autoLock === "15m" ||
      parsed.autoLock === "manual"
        ? parsed.autoLock
        : "manual";
    return {
      enabled: Boolean(parsed.enabled && parsed.pinHash && parsed.pinSalt),
      pinHash: typeof parsed.pinHash === "string" ? parsed.pinHash : "",
      pinSalt: typeof parsed.pinSalt === "string" ? parsed.pinSalt : "",
      pinLength: parsed.pinLength === 6 ? 6 : 4,
      biometricEnabled: Boolean(parsed.biometricEnabled && parsed.biometricCredentialId),
      biometricCredentialId:
        typeof parsed.biometricCredentialId === "string" ? parsed.biometricCredentialId : null,
      autoLock,
      failedAttempts:
        typeof parsed.failedAttempts === "number" && parsed.failedAttempts > 0
          ? Math.floor(parsed.failedAttempts)
          : 0,
      lockoutUntil:
        typeof parsed.lockoutUntil === "number" && parsed.lockoutUntil > 0
          ? parsed.lockoutUntil
          : null,
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

let cachedConfigRaw: string | null | undefined;
let cachedConfig: AppLockConfig = DEFAULT_CONFIG;

function getConfigSnapshot(): AppLockConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return DEFAULT_CONFIG;
  }
  if (raw !== cachedConfigRaw) {
    cachedConfigRaw = raw;
    cachedConfig = readConfig();
  }
  return cachedConfig;
}

const listeners = new Set<() => void>();
let forceLocked = false;

function emit() {
  cachedConfigRaw = undefined;
  listeners.forEach((cb) => cb());
}

function writeConfig(next: AppLockConfig) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage blocked
  }
  emit();
}

function setSessionUnlocked(unlocked: boolean) {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(UNLOCKED_KEY, "1");
    } else {
      window.sessionStorage.removeItem(UNLOCKED_KEY);
    }
  } catch {
    // ignore sessionStorage failure
  }
}

function isSessionUnlocked(): boolean {
  if (typeof window === "undefined") return true;
  if (forceLocked) return false;
  try {
    return window.sessionStorage.getItem(UNLOCKED_KEY) === "1";
  } catch {
    return false;
  }
}

export function getAppLockState(): {
  config: AppLockConfig;
  locked: boolean;
} {
  const config = getConfigSnapshot();
  if (!config.enabled) return { config, locked: false };
  return { config, locked: !isSessionUnlocked() };
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAppLockConfig(): AppLockConfig {
  return useSyncExternalStore(subscribe, getConfigSnapshot, () => DEFAULT_CONFIG);
}

export function useIsAppLocked(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => getAppLockState().locked,
    () => false,
  );
}

export async function enablePinLock(pin: string, autoLock: AutoLockMode = "manual"): Promise<boolean> {
  if (!isValidPinFormat(pin)) return false;
  const salt = generateSalt();
  const pinHash = await hashPin(pin, salt);
  forceLocked = false;
  setSessionUnlocked(true);
  writeConfig({
    enabled: true,
    pinHash,
    pinSalt: salt,
    pinLength: pin.length === 6 ? 6 : 4,
    biometricEnabled: false,
    biometricCredentialId: null,
    autoLock,
    failedAttempts: 0,
    lockoutUntil: null,
    updatedAt: Date.now(),
  });
  return true;
}

export async function changePinLock(currentPin: string, newPin: string): Promise<"ok" | "wrong-pin" | "invalid" | "locked-out"> {
  if (!isValidPinFormat(newPin)) return "invalid";
  const check = await verifyPin(currentPin);
  if (check === "locked-out") return "locked-out";
  if (check !== "ok") return "wrong-pin";
  const prev = getConfigSnapshot();
  const salt = generateSalt();
  const pinHash = await hashPin(newPin, salt);
  writeConfig({
    ...prev,
    pinHash,
    pinSalt: salt,
    pinLength: newPin.length === 6 ? 6 : 4,
    failedAttempts: 0,
    lockoutUntil: null,
    updatedAt: Date.now(),
  });
  return "ok";
}

export function updateAutoLockMode(autoLock: AutoLockMode) {
  const prev = getConfigSnapshot();
  if (!prev.enabled) return;
  writeConfig({ ...prev, autoLock, updatedAt: Date.now() });
}

export function lockAppNow() {
  const config = getConfigSnapshot();
  if (!config.enabled) return;
  forceLocked = true;
  setSessionUnlocked(false);
  emit();
}

export function markAppUnlocked() {
  forceLocked = false;
  setSessionUnlocked(true);
  const prev = getConfigSnapshot();
  if (prev.failedAttempts > 0 || prev.lockoutUntil) {
    writeConfig({ ...prev, failedAttempts: 0, lockoutUntil: null });
  } else {
    emit();
  }
}

export async function verifyPin(
  pin: string,
  now: number = Date.now(),
): Promise<"ok" | "wrong" | "locked-out"> {
  const prev = getConfigSnapshot();
  if (!prev.enabled) return "ok";

  if (prev.lockoutUntil && now < prev.lockoutUntil) {
    return "locked-out";
  }

  const candidateHash = await hashPin(pin, prev.pinSalt);
  if (candidateHash === prev.pinHash) {
    markAppUnlocked();
    return "ok";
  }

  const nextAttempts = (prev.lockoutUntil && now >= prev.lockoutUntil ? 0 : prev.failedAttempts) + 1;
  if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
    writeConfig({
      ...prev,
      failedAttempts: nextAttempts,
      lockoutUntil: now + LOCKOUT_DURATION_MS,
    });
    return "locked-out";
  }

  writeConfig({
    ...prev,
    failedAttempts: nextAttempts,
    lockoutUntil: null,
  });
  return "wrong";
}

export function getRemainingLockoutSeconds(config: AppLockConfig, now: number = Date.now()): number {
  if (!config.lockoutUntil || now >= config.lockoutUntil) return 0;
  return Math.ceil((config.lockoutUntil - now) / 1000);
}

export async function disablePinLockWithPin(currentPin: string): Promise<"ok" | "wrong" | "locked-out"> {
  const res = await verifyPin(currentPin);
  if (res !== "ok") return res;
  resetAppLock();
  return "ok";
}

/** Clears only local app lock configuration; never deletes farm records. */
export function resetAppLock() {
  forceLocked = false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(UNLOCKED_KEY);
    window.sessionStorage.removeItem(HIDDEN_AT_KEY);
  } catch {
    // ignore storage failures
  }
  emit();
}

export function autoLockDelayMs(mode: AutoLockMode): number | null {
  if (mode === "immediate") return 0;
  if (mode === "1m") return 60_000;
  if (mode === "5m") return 5 * 60_000;
  if (mode === "15m") return 15 * 60_000;
  return null;
}

export function handleVisibilityChange(allowSmartAutoLock: boolean = true) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!allowSmartAutoLock) return;
  const config = getConfigSnapshot();
  if (!config.enabled) return;
  const delay = autoLockDelayMs(config.autoLock);
  if (delay === null) return;

  if (document.visibilityState === "hidden") {
    try {
      window.sessionStorage.setItem(HIDDEN_AT_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    return;
  }

  if (document.visibilityState === "visible") {
    try {
      const hiddenAtRaw = window.sessionStorage.getItem(HIDDEN_AT_KEY);
      window.sessionStorage.removeItem(HIDDEN_AT_KEY);
      if (!hiddenAtRaw) return;
      const elapsed = Date.now() - Number(hiddenAtRaw);
      if (Number.isFinite(elapsed) && elapsed >= delay) {
        lockAppNow();
      }
    } catch {
      // ignore
    }
  }
}

/* ---------- WebAuthn Biometric (Fingerprint / Face Lock) ---------- */

export async function isBiometricAvailable(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (
    typeof window.PublicKeyCredential === "undefined" ||
    typeof navigator === "undefined" ||
    !navigator.credentials
  ) {
    return false;
  }
  try {
    const fn = window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable;
    if (typeof fn !== "function") return false;
    return await fn.call(window.PublicKeyCredential);
  } catch {
    return false;
  }
}

export function isInIframe(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export type BiometricResult =
  | { ok: true }
  | { ok: false; reason: "unsupported" | "iframe" | "cancelled" | "error" };

export async function registerBiometric(): Promise<BiometricResult> {
  const prev = getConfigSnapshot();
  if (!prev.enabled) return { ok: false, reason: "error" };
  if (isInIframe()) return { ok: false, reason: "iframe" };
  const supported = await isBiometricAvailable();
  if (!supported) return { ok: false, reason: "unsupported" };

  try {
    const userId = randomBytes(16);
    const challenge = randomBytes(32);
    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: "GavRan Farm",
          id: window.location.hostname,
        },
        user: {
          id: userId,
          name: "gavran-farm-owner",
          displayName: "GavRan Farm Owner",
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" }, // ES256
          { alg: -257, type: "public-key" }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred",
        },
        timeout: 60_000,
        attestation: "none",
      },
    })) as PublicKeyCredential | null;

    if (!credential) return { ok: false, reason: "cancelled" };
    const credId = bytesToBase64Url(new Uint8Array(credential.rawId));
    writeConfig({
      ...prev,
      biometricEnabled: true,
      biometricCredentialId: credId,
      updatedAt: Date.now(),
    });
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "AbortError")) {
      return { ok: false, reason: "cancelled" };
    }
    if (err instanceof DOMException && err.name === "SecurityError") {
      return { ok: false, reason: "iframe" };
    }
    return { ok: false, reason: "error" };
  }
}

export function disableBiometric() {
  const prev = getConfigSnapshot();
  if (!prev.enabled) return;
  writeConfig({
    ...prev,
    biometricEnabled: false,
    biometricCredentialId: null,
    updatedAt: Date.now(),
  });
}

export async function verifyBiometric(): Promise<BiometricResult> {
  const config = getConfigSnapshot();
  if (!config.enabled || !config.biometricEnabled || !config.biometricCredentialId) {
    return { ok: false, reason: "unsupported" };
  }
  if (isInIframe()) return { ok: false, reason: "iframe" };
  const supported = await isBiometricAvailable();
  if (!supported) return { ok: false, reason: "unsupported" };

  try {
    const challenge = randomBytes(32);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: base64UrlToBytes(config.biometricCredentialId),
            type: "public-key",
            transports: ["internal"],
          },
        ],
        userVerification: "required",
        timeout: 60_000,
      },
    });
    if (!assertion) return { ok: false, reason: "cancelled" };
    markAppUnlocked();
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "AbortError")) {
      return { ok: false, reason: "cancelled" };
    }
    if (err instanceof DOMException && err.name === "SecurityError") {
      return { ok: false, reason: "iframe" };
    }
    return { ok: false, reason: "error" };
  }
}
