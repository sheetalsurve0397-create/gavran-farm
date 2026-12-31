import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getOrCreateDeviceId, getProStatusSnapshot, markDeviceLocked, setAdminAccess } from "@/lib/pro";
import { loadMobileBackupFn, saveMobileBackupFn } from "@/lib/pro.functions";
import { emptyFarmData } from "./types";
import { farm, onFarmChange } from "./store";

/*
 * The browser copy stays the working copy (offline first).
 * 1) For regular customers with active mobile PRO, data is automatically mirrored to
 *    `customer_backups` keyed by their 10-digit mobile number and authorized by device_id.
 * 2) When an owner/admin signs in via Supabase Auth, data continues mirroring to `farm_data`.
 */
const DIRTY_KEY = "gavranfarm:sync-dirty";
const MOBILE_DIRTY_KEY = "gavranfarm:mobile-sync-dirty";
const MOBILE_LAST_SAVED_KEY = "gavranfarm:mobile-sync-saved-at";

export type SyncState = {
  status: "signed-out" | "syncing" | "saved" | "offline" | "error";
  email: string | null;
};

export type MobileSyncState = {
  status: "idle" | "syncing" | "saved" | "offline" | "error" | "locked";
  lastSavedAt: string | null;
};

let state: SyncState = { status: "signed-out", email: null };
let mobileState: MobileSyncState = { status: "idle", lastSavedAt: null };
const subs = new Set<() => void>();
const mobileSubs = new Set<() => void>();

const set = (s: Partial<SyncState>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};

const setMobile = (s: Partial<MobileSyncState>) => {
  mobileState = { ...mobileState, ...s };
  mobileSubs.forEach((f) => f());
};

let userId: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let mobileTimer: ReturnType<typeof setTimeout> | undefined;

const isDirty = () => window.localStorage.getItem(DIRTY_KEY) === "1";
const setDirty = (v: boolean) =>
  v ? window.localStorage.setItem(DIRTY_KEY, "1") : window.localStorage.removeItem(DIRTY_KEY);

const isMobileDirty = () => window.localStorage.getItem(MOBILE_DIRTY_KEY) === "1";
const setMobileDirty = (v: boolean) =>
  v
    ? window.localStorage.setItem(MOBILE_DIRTY_KEY, "1")
    : window.localStorage.removeItem(MOBILE_DIRTY_KEY);

function readLastSavedAt(): string | null {
  try {
    return window.localStorage.getItem(MOBILE_LAST_SAVED_KEY);
  } catch {
    return null;
  }
}

function writeLastSavedAt(iso: string) {
  try {
    window.localStorage.setItem(MOBILE_LAST_SAVED_KEY, iso);
  } catch {
    // Ignore storage errors
  }
}

function activeMobileSession(): { mobileNumber: string; deviceId: string } | null {
  const pro = getProStatusSnapshot();
  if (!pro.isPro || pro.isExpired || pro.deviceLocked || !pro.mobileNumber) {
    return null;
  }
  return { mobileNumber: pro.mobileNumber, deviceId: getOrCreateDeviceId() };
}

export function isLocalFarmEmpty(): boolean {
  const bundle = farm.snapshotAll();
  if (bundle.farms.length > 1) return false;
  const only = bundle.farms[0];
  const data = only ? bundle.dataByFarmId[only.id] : undefined;
  return (
    JSON.stringify({ ...(data ?? emptyFarmData()), settings: null }) ===
    JSON.stringify({ ...emptyFarmData(), settings: null })
  );
}

async function push() {
  if (!userId) return;
  if (!navigator.onLine) return set({ status: "offline" });
  set({ status: "syncing" });
  const { error } = await supabase.from("farm_data").upsert({
    user_id: userId,
    data: JSON.parse(JSON.stringify(farm.snapshotAll())),
    updated_at: new Date().toISOString(),
  });
  if (error) return set({ status: "error" });
  setDirty(false);
  set({ status: "saved" });
}

export async function flushCloudSyncNow() {
  if (!userId || !isDirty()) return;
  clearTimeout(timer);
  await push();
}

async function pull(uid: string) {
  set({ status: "syncing" });
  const { data, error } = await supabase
    .from("farm_data")
    .select("data")
    .eq("user_id", uid)
    .maybeSingle();
  if (error) return set({ status: navigator.onLine ? "error" : "offline" });
  if (data && !isDirty()) farm.replaceAllFromCloud(data.data);
  else if (data && isLocalFarmEmpty()) farm.replaceAllFromCloud(data.data);
  else return push();
  set({ status: "saved" });
}

export async function backupToMobileCloudNow(): Promise<
  "saved" | "offline" | "error" | "locked" | "inactive"
> {
  const session = activeMobileSession();
  if (!session) return "inactive";
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    setMobile({ status: "offline" });
    return "offline";
  }
  setMobile({ status: "syncing" });
  try {
    const payload = JSON.parse(JSON.stringify(farm.snapshotAll())) as Record<string, unknown>;
    const res = await saveMobileBackupFn({
      data: {
        mobileNumber: session.mobileNumber,
        deviceId: session.deviceId,
        payload,
      },
    });
    if (!res.ok) {
      if (res.reason === "device_locked") {
        markDeviceLocked(session.mobileNumber);
        setMobile({ status: "locked" });
        return "locked";
      }
      setMobile({ status: "error" });
      return "error";
    }
    setMobileDirty(false);
    writeLastSavedAt(res.updatedAt);
    setMobile({ status: "saved", lastSavedAt: res.updatedAt });
    return "saved";
  } catch {
    setMobile({ status: navigator.onLine ? "error" : "offline" });
    return navigator.onLine ? "error" : "offline";
  }
}

export async function restoreFromMobileCloudNow(
  mobileOverride?: string,
): Promise<"restored" | "empty" | "error" | "locked" | "inactive"> {
  const pro = getProStatusSnapshot();
  const mobileNumber = mobileOverride ?? pro.mobileNumber;
  if (!mobileNumber) return "inactive";
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    setMobile({ status: "offline" });
    return "error";
  }
  setMobile({ status: "syncing" });
  try {
    const deviceId = getOrCreateDeviceId();
    const res = await loadMobileBackupFn({
      data: { mobileNumber, deviceId },
    });
    if (!res.ok) {
      if (res.reason === "device_locked") {
        markDeviceLocked(mobileNumber);
        setMobile({ status: "locked" });
        return "locked";
      }
      setMobile({ status: "error" });
      return "error";
    }
    if (!res.payload) {
      setMobile({ status: "idle" });
      return "empty";
    }
    farm.replaceAllFromCloud(res.payload);
    setMobileDirty(false);
    if (res.updatedAt) writeLastSavedAt(res.updatedAt);
    setMobile({ status: "saved", lastSavedAt: res.updatedAt ?? new Date().toISOString() });
    return "restored";
  } catch {
    setMobile({ status: navigator.onLine ? "error" : "offline" });
    return "error";
  }
}

export function startCloudSync() {
  const lastSaved = readLastSavedAt();
  if (lastSaved) {
    setMobile({ status: "saved", lastSavedAt: lastSaved });
  }

  const offChange = onFarmChange((fromCloud) => {
    if (fromCloud) return;
    setDirty(true);
    setMobileDirty(true);

    if (userId) {
      clearTimeout(timer);
      timer = setTimeout(push, 1500);
    }

    if (activeMobileSession()) {
      clearTimeout(mobileTimer);
      mobileTimer = setTimeout(() => {
        void backupToMobileCloudNow();
      }, 1800);
    }
  });

  const onOnline = () => {
    if (userId && isDirty()) void push();
    if (activeMobileSession() && isMobileDirty()) void backupToMobileCloudNow();
  };
  window.addEventListener("online", onOnline);

  // On startup: if active mobile PRO is empty locally, silently pull cloud backup once.
  if (activeMobileSession() && isLocalFarmEmpty()) {
    void restoreFromMobileCloudNow();
  } else if (activeMobileSession() && isMobileDirty()) {
    void backupToMobileCloudNow();
  }

  let disposed = false;
  let authTimer: ReturnType<typeof setTimeout> | undefined;
  const syncAdminAccess = async (uid: string | null) => {
    if (!uid) {
      setAdminAccess(false);
      return;
    }
    try {
      const { data, error } = await supabase.rpc("has_role", { _user_id: uid, _role: "admin" });
      if (disposed || userId !== uid) return;
      setAdminAccess(!error && data === true);
    } catch {
      if (!disposed && userId === uid) setAdminAccess(false);
    }
  };

  const applySession = (session: { user: { id: string; email?: string | null } } | null) => {
    const next = session?.user.id ?? null;
    if (next === userId) return;
    userId = next;
    clearTimeout(authTimer);
    if (!next) {
      setAdminAccess(false);
      set({ status: "signed-out", email: null });
      return;
    }
    set({ email: session?.user.email ?? null });
    authTimer = setTimeout(() => {
      void pull(next);
      void syncAdminAccess(next);
    }, 0);
  };

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    applySession(session);
  });

  void supabase.auth.getSession().then(({ data: sessionData }) => {
    if (!disposed) applySession(sessionData.session);
  });

  return () => {
    disposed = true;
    userId = null;
    offChange();
    clearTimeout(timer);
    clearTimeout(authTimer);
    clearTimeout(mobileTimer);
    window.removeEventListener("online", onOnline);
    data.subscription.unsubscribe();
  };
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => state,
    () => state,
  );
}

export function useMobileSyncState(): MobileSyncState {
  return useSyncExternalStore(
    (cb) => (mobileSubs.add(cb), () => void mobileSubs.delete(cb)),
    () => mobileState,
    () => mobileState,
  );
}
