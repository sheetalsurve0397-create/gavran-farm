import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useDemoMode } from "@/lib/farm/store";
import { useProStatus } from "@/lib/pro";

export type FormKind =
  | "daily"
  | "eggsFeed"
  | "sale"
  | "feed"
  | "expense"
  | "supplierPayment"
  | "task"
  | "batch"
  | "customer"
  | "payment"
  | "vaccine"
  | "owner"
  | "weight"
  | "loose"
  | "cash"
  | "hatch";

/** editId opens the form pre-filled to update that record instead of adding a new one */
export type FormPreset = {
  customerId?: string;
  batchId?: string;
  supplier?: string;
  editId?: string;
};

type Ctx = {
  kind: FormKind | null;
  preset: FormPreset;
  allEntriesOpen: boolean;
  open: (kind: FormKind, preset?: FormPreset) => void;
  close: () => void;
  openAllEntries: () => void;
  closeAllEntries: () => void;
};

const FormsContext = createContext<Ctx | null>(null);

export function FormsProvider({ children }: { children: ReactNode }) {
  const pro = useProStatus();
  const demo = useDemoMode();
  const unlocked = demo || (pro.isPro && !pro.isExpired);

  const [kind, setKind] = useState<FormKind | null>(null);
  const [preset, setPreset] = useState<FormPreset>({});
  const [allEntriesOpen, setAllEntriesOpen] = useState(false);

  const open = useCallback(
    (k: FormKind, p?: FormPreset) => {
      if (!unlocked) {
        toast.error("ही सुविधा वापरण्यासाठी PRO प्लॅन सक्रिय करा.");
        return;
      }
      setAllEntriesOpen(false);
      setPreset(p ?? {});
      setKind(k);
    },
    [unlocked],
  );
  const close = useCallback(() => setKind(null), []);
  const openAllEntries = useCallback(() => {
    if (!unlocked) {
      toast.error("नोंदी करण्यासाठी PRO प्लॅन सक्रिय करा.");
      return;
    }
    setAllEntriesOpen(true);
  }, [unlocked]);
  const closeAllEntries = useCallback(() => setAllEntriesOpen(false), []);

  const value = useMemo(
    () => ({ kind, preset, allEntriesOpen, open, close, openAllEntries, closeAllEntries }),
    [kind, preset, allEntriesOpen, open, close, openAllEntries, closeAllEntries],
  );
  return <FormsContext.Provider value={value}>{children}</FormsContext.Provider>;
}

export function useForms() {
  const ctx = useContext(FormsContext);
  if (!ctx) throw new Error("useForms must be used inside FormsProvider");
  return ctx;
}
