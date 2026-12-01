import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type FormKind = "daily" | "sale" | "feed" | "batch" | "customer" | "payment" | "vaccine" | "owner" | "weight" | "loose";

/** editId opens the form pre-filled to update that record instead of adding a new one */
export type FormPreset = { customerId?: string; batchId?: string; editId?: string };

type Ctx = {
  kind: FormKind | null;
  preset: FormPreset;
  open: (kind: FormKind, preset?: FormPreset) => void;
  close: () => void;
};

const FormsContext = createContext<Ctx | null>(null);

export function FormsProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<FormKind | null>(null);
  const [preset, setPreset] = useState<FormPreset>({});
  const open = useCallback((k: FormKind, p?: FormPreset) => {
    setPreset(p ?? {});
    setKind(k);
  }, []);
  const close = useCallback(() => setKind(null), []);
  const value = useMemo(() => ({ kind, preset, open, close }), [kind, preset, open, close]);
  return <FormsContext.Provider value={value}>{children}</FormsContext.Provider>;
}

export function useForms() {
  const ctx = useContext(FormsContext);
  if (!ctx) throw new Error("useForms must be used inside FormsProvider");
  return ctx;
}
