import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const SESSION_FLAG = "gavranfarm:visit-counted";
const LAST_COUNT = "gavranfarm:visitors";

/**
 * Counts this browser visit once per session, then returns the shared total.
 * Offline it falls back to the last total seen on this device.
 */
async function fetchVisitors(): Promise<number | null> {
  const counted = window.sessionStorage.getItem(SESSION_FLAG) === "1";
  const { data, error } = counted ? await supabase.rpc("get_visitor_count") : await supabase.rpc("record_visit");
  if (error || typeof data !== "number") {
    const last = Number(window.localStorage.getItem(LAST_COUNT));
    return Number.isFinite(last) && last > 0 ? last : null;
  }
  window.sessionStorage.setItem(SESSION_FLAG, "1");
  window.localStorage.setItem(LAST_COUNT, String(data));
  return data;
}

export function useVisitorCount() {
  return useQuery({ queryKey: ["visitors"], queryFn: fetchVisitors, staleTime: 60_000, retry: false });
}
