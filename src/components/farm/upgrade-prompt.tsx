import { Link } from "@tanstack/react-router";
import { Check, Crown, Lock, Minus, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useMobileCheckout } from "@/components/farm/mobile-checkout-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { setDemoMode, useDemoMode } from "@/lib/farm/store";
import {
  FREE_PLAN,
  PLAN_COMPARISON,
  PRO_FEATURE_META,
  PURCHASES,
  type ProFeatureKey,
} from "@/lib/plans";
import { isProActive, useProStatus } from "@/lib/pro";

type UpgradeTarget = ProFeatureKey | { title: string; desc?: string };

type UpgradePromptContextValue = {
  unlocked: boolean;
  openUpgradePrompt: (target?: UpgradeTarget) => void;
  requirePro: (target: UpgradeTarget, onAllowed: () => void) => void;
};

const UpgradePromptContext = createContext<UpgradePromptContextValue | null>(null);

function resolveTarget(target?: UpgradeTarget): { title: string; desc: string } {
  if (!target) {
    return {
      title: "ही PRO सुविधा आहे",
      desc: "सर्व प्रगत खातेवही, अहवाल, बॅच व्यवस्थापन आणि ऑटो क्लाउड बॅकअपसाठी PRO प्लॅनमध्ये अपग्रेड करा.",
    };
  }
  if (typeof target === "string") {
    return PRO_FEATURE_META[target];
  }
  return {
    title: target.title,
    desc:
      target.desc ??
      "ही सुविधा वापरण्यासाठी GavRan Farm PRO प्लॅनमध्ये अपग्रेड करा.",
  };
}

export function useUpgradePrompt(): UpgradePromptContextValue {
  const ctx = useContext(UpgradePromptContext);
  if (!ctx) {
    throw new Error("useUpgradePrompt must be used inside UpgradePromptProvider");
  }
  return ctx;
}

export function UpgradePromptProvider({ children }: { children: ReactNode }) {
  const pro = useProStatus();
  const demo = useDemoMode();
  const { openCheckout, openRestore } = useMobileCheckout();
  const unlocked = demo || isProActive(pro);

  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<UpgradeTarget | undefined>(undefined);

  const openUpgradePrompt = useCallback((nextTarget?: UpgradeTarget) => {
    setTarget(nextTarget);
    setOpen(true);
  }, []);

  const requirePro = useCallback(
    (nextTarget: UpgradeTarget, onAllowed: () => void) => {
      if (unlocked) {
        onAllowed();
        return;
      }
      openUpgradePrompt(nextTarget);
    },
    [unlocked, openUpgradePrompt],
  );

  const value = useMemo<UpgradePromptContextValue>(
    () => ({ unlocked, openUpgradePrompt, requirePro }),
    [unlocked, openUpgradePrompt, requirePro],
  );

  const info = resolveTarget(target);

  return (
    <UpgradePromptContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden border-2 border-gold bg-card p-0 shadow-card sm:max-w-md">
          <div className="bg-pine px-5 py-4 text-pine-foreground">
            <DialogHeader className="space-y-1.5 text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-gold">
                <span className="grid size-6 place-items-center rounded-full bg-gold/20 text-gold">
                  <Lock className="size-3.5" />
                </span>
                <span>PRO मध्ये अपग्रेड करा</span>
              </div>
              <DialogTitle className="font-display text-xl font-extrabold leading-snug text-pine-foreground">
                {info.title}
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-pine-foreground/85">
                {info.desc}
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="grid gap-3.5 p-5">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-card-line bg-muted/40 p-3">
                <div className="font-bold text-muted-foreground">{FREE_PLAN.name}</div>
                <div className="mt-0.5 font-display text-lg font-extrabold text-foreground">
                  ₹{FREE_PLAN.price}
                </div>
                <ul className="mt-2 grid gap-1 text-[11px] text-muted-foreground">
                  <li className="flex items-center gap-1">
                    <Check className="size-3 shrink-0 text-success" />
                    <span>रोजच्या साध्या नोंदी</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <Minus className="size-3 shrink-0" />
                    <span>उधारी व FCR लॉक</span>
                  </li>
                </ul>
              </div>
              <div className="rounded-xl border-2 border-gold bg-tint-amber/40 p-3">
                <div className="flex items-center gap-1 font-bold text-primary">
                  <Crown className="size-3.5 text-gold-deep" />
                  <span>PRO प्लॅन</span>
                </div>
                <div className="mt-0.5 font-display text-lg font-extrabold text-primary">
                  ₹{PURCHASES.monthly.price}/महिना
                </div>
                <ul className="mt-2 grid gap-1 text-[11px] text-foreground">
                  <li className="flex items-center gap-1">
                    <Check className="size-3 shrink-0 text-success" />
                    <span>सर्व सुविधा अनलॉक</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <Check className="size-3 shrink-0 text-success" />
                    <span>वार्षिकसह मोफत ई-बुक</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="grid gap-2">
              <Button
                type="button"
                size="lg"
                variant="gold"
                className="w-full font-extrabold"
                onClick={() => {
                  setOpen(false);
                  openCheckout("annual");
                }}
              >
                <Crown className="size-4 shrink-0" />
                <span>वार्षिक PRO घ्या · ₹{PURCHASES.yearly.price}/वर्ष (+ मोफत ई-बुक)</span>
              </Button>
              <Button
                type="button"
                size="lg"
                variant="default"
                className="w-full font-bold"
                onClick={() => {
                  setOpen(false);
                  openCheckout("monthly");
                }}
              >
                <Smartphone className="size-4 shrink-0" />
                <span>मासिक PRO घ्या · ₹{PURCHASES.monthly.price}/महिना</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openRestore();
                }}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <ShieldCheck className="size-3.5" />
                आधीच पेमेंट केले?
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoMode(true);
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 font-semibold text-tint-amber-ink hover:underline"
              >
                <Sparkles className="size-3.5" />
                डेमोमध्ये मोफत पहा
              </button>
            </div>

            <Link
              to="/plans"
              onClick={() => setOpen(false)}
              className="text-center text-xs font-bold text-primary hover:underline"
            >
              मोफत vs PRO संपूर्ण तुलना पहा →
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </UpgradePromptContext.Provider>
  );
}

export function ProLockCard({
  feature,
  compact = false,
}: {
  feature: ProFeatureKey;
  compact?: boolean;
}) {
  const { openUpgradePrompt } = useUpgradePrompt();
  const meta = PRO_FEATURE_META[feature];

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => openUpgradePrompt(feature)}
        className="flex w-full items-center gap-3 rounded-2xl border border-gold/50 bg-tint-amber/35 p-3.5 text-left transition-colors hover:bg-tint-amber/60"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pine text-gold">
          <Lock className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-primary">
            <span>{meta.title}</span>
            <span
              data-no-translate
              className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-gold-foreground"
            >
              PRO
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{meta.desc}</p>
        </div>
      </button>
    );
  }

  return (
    <div className="rounded-3xl border-2 border-gold/60 bg-card p-6 text-center shadow-card">
      <div className="mx-auto grid size-14 place-items-center rounded-full border-2 border-gold bg-pine text-gold shadow-card">
        <Lock className="size-6" />
      </div>
      <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-tint-amber px-2.5 py-0.5 text-[11px] font-bold text-tint-amber-ink">
        <Crown className="size-3.5" />
        <span>PRO प्लॅन सुविधा</span>
      </div>
      <h2 className="mt-2 font-display text-xl font-extrabold text-primary">{meta.title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {meta.desc}
      </p>
      <p className="mt-2 text-xs font-semibold text-muted-foreground">
        तुम्ही सध्या <span className="font-bold text-primary">मोफत बेसिक प्लॅन (₹0)</span> वर आहात.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <Button
          type="button"
          size="lg"
          variant="gold"
          className="font-extrabold"
          onClick={() => openUpgradePrompt(feature)}
        >
          <Crown className="size-4" />
          <span>PRO मध्ये अपग्रेड करा</span>
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={() => setDemoMode(true)}>
          <Sparkles className="size-4" />
          <span>डेमोमध्ये वापरून पहा</span>
        </Button>
      </div>
    </div>
  );
}

export function PlanComparisonTable() {
  const categories = Array.from(new Set(PLAN_COMPARISON.map((row) => row.category)));

  return (
    <div className="overflow-hidden rounded-2xl border border-card-line bg-card shadow-card">
      <div className="grid grid-cols-[minmax(0,1fr)_76px_88px] items-center gap-2 border-b bg-pine px-3 py-3 text-xs font-extrabold text-pine-foreground sm:grid-cols-[minmax(0,1fr)_110px_130px] sm:px-4 sm:text-sm">
        <div>सुविधा</div>
        <div className="text-center">
          <div>मोफत</div>
          <div className="text-[11px] font-semibold text-pine-foreground/80">₹0</div>
        </div>
        <div className="text-center text-gold">
          <div>PRO</div>
          <div className="text-[11px] font-semibold text-gold/90">₹99/म · ₹799/व</div>
        </div>
      </div>

      <div className="divide-y">
        {categories.map((cat) => (
          <div key={cat}>
            <div className="bg-muted/60 px-3 py-1.5 text-[11px] font-bold text-primary sm:px-4">
              {cat}
            </div>
            <div className="divide-y">
              {PLAN_COMPARISON.filter((r) => r.category === cat).map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[minmax(0,1fr)_76px_88px] items-center gap-2 px-3 py-2.5 text-xs sm:grid-cols-[minmax(0,1fr)_110px_130px] sm:px-4 sm:text-sm"
                >
                  <div className="font-medium leading-snug text-foreground">{row.label}</div>
                  <div className="flex justify-center">
                    {row.free === true ? (
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-tint-green text-tint-green-ink">
                        <Check className="size-3.5 stroke-[2.6]" />
                      </span>
                    ) : row.free === false ? (
                      <span
                        className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground"
                        aria-label="उपलब्ध नाही"
                      >
                        <Lock className="size-3" />
                      </span>
                    ) : (
                      <span className="text-center text-[11px] font-bold text-foreground">
                        {row.free}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-center">
                    {row.pro === true ? (
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-tint-amber text-tint-amber-ink">
                        <Check className="size-3.5 stroke-[2.6]" />
                      </span>
                    ) : (
                      <span className="rounded-md bg-tint-amber px-1.5 py-0.5 text-center text-[10px] font-bold leading-tight text-tint-amber-ink sm:text-[11px]">
                        {row.pro}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
