import { useHydrated } from "@tanstack/react-router";
import { todayStr } from "./dates";

/** Today's local date after hydration; "" during SSR so markup matches */
export function useToday(): string {
  const hydrated = useHydrated();
  return hydrated ? todayStr() : "";
}
