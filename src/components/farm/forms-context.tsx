import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { FORM_PRO_FEATURE } from "@/lib/plans";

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
  | "hatch"
  | "transfer";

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
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();

  const [kind, setKind] = useState<FormKind | null>(null);
  const [preset, setPreset] = useState<FormPreset>({});
  const [allEntriesOpen, setAllEntriesOpen] = useState(false);

  const open = useCallback(
    (k: FormKind, p?: FormPreset) => {
      const proFeature = FORM_PRO_FEATURE[k];
      if (!unlocked && proFeature) {
        openUpgradePrompt(proFeature);
        return;
      }
      setAllEntriesOpen(false);
      setPreset(p ?? {});
      setKind(k);
    },
    [unlocked, openUpgradePrompt],
  );
  const close = useCallback(() => setKind(null), []);
  const openAllEntries = useCallback(() => {
    setAllEntriesOpen(true);
  }, []);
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
