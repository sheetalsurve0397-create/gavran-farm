import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { emptyFarmData } from "./types";
import { farm, onFarmChange } from "./store";

/*
 * The browser copy stays the working copy (offline first). When a farmer is
 * signed in, it is mirrored to their private farm_data row: on sign-in the
 * account copy wins unless this device has unsent changes; after that every
 * save is pushed (debounced), and retried when the device comes back online.
 */
const DIRTY_KEY = "gavranfarm:sync-dirty";
export type SyncState = { status: "signed-out" | "syncing" | "saved" | "offline" | "error"; email: string | null };

let state: SyncState = { status: "signed-out", email: null };
const subs = new Set<() => void>();
const set = (s: Partial<SyncState>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};
let userId: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const isDirty = () => window.localStorage.getItem(DIRTY_KEY) === "1";
const setDirty = (v: boolean) => (v ? window.localStorage.setItem(DIRTY_KEY, "1") : window.localStorage.removeItem(DIRTY_KEY));
const isEmpty = () => {
  const bundle = farm.snapshotAll();
  if (bundle.farms.length > 1) return false;
  const only = bundle.farms[0];
  const data = only ? bundle.dataByFarmId[only.id] : undefined;
  return (
    JSON.stringify({ ...(data ?? emptyFarmData()), settings: null }) ===
    JSON.stringify({ ...emptyFarmData(), settings: null })
  );
};

async function push() {
  if (!userId) return;
  if (!navigator.onLine) return set({ status: "offline" });
  set({ status: "syncing" });
  const { error } = await supabase
    .from("farm_data")
    .upsert({
      user_id: userId,
      data: JSON.parse(JSON.stringify(farm.snapshotAll())),
      updated_at: new Date().toISOString(),
    });
  if (error) return set({ status: "error" });
  setDirty(false);
  set({ status: "saved" });
}

async function pull(uid: string) {
  set({ status: "syncing" });
  const { data, error } = await supabase.from("farm_data").select("data").eq("user_id", uid).maybeSingle();
  if (error) return set({ status: navigator.onLine ? "error" : "offline" });
  if (data && !isDirty()) farm.replaceAllFromCloud(data.data);
  else if (data && isEmpty()) farm.replaceAllFromCloud(data.data);
  else return push();
  set({ status: "saved" });
}

export function startCloudSync() {
  const offChange = onFarmChange((fromCloud) => {
    if (fromCloud) return;
    setDirty(true);
    if (!userId) return;
    clearTimeout(timer);
    timer = setTimeout(push, 1500);
  });
  const onOnline = () => userId && isDirty() && push();
  window.addEventListener("online", onOnline);
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const next = session?.user.id ?? null;
    if (next === userId) return;
    userId = next;
    if (!next) return set({ status: "signed-out", email: null });
    set({ email: session?.user.email ?? null });
    setTimeout(() => void pull(next), 0);
  });
  return () => {
    offChange();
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
