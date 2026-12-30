import { Link } from "@tanstack/react-router";
import { BookOpen, Check, Crown, Lock, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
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
  MONTHLY_PLAN_META,
  PLAN_COMPARISON,
  PRO_FEATURE_META,
  PRO_VIEW_ONLY_BANNER,
  YEARLY_PLAN_META,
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
      title: "GavRan Farm PRO प्लॅन्स",
      desc: PRO_VIEW_ONLY_BANNER,
    };
  }
  if (typeof target === "string") {
    return PRO_FEATURE_META[target];
  }
  return {
    title: target.title,
    desc: target.desc ?? PRO_VIEW_ONLY_BANNER,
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
        <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-gold bg-card p-0 shadow-card sm:max-w-3xl">
          <div className="bg-pine px-5 py-4 text-pine-foreground">
            <DialogHeader className="space-y-1.5 text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-gold">
                <span className="grid size-6 place-items-center rounded-full bg-gold/20 text-gold">
                  <Lock className="size-3.5" />
                </span>
                <span>{PRO_VIEW_ONLY_BANNER}</span>
              </div>
              <DialogTitle className="font-display text-xl font-extrabold leading-snug text-pine-foreground">
                {info.title}
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-pine-foreground/85">
                {info.desc}
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="grid gap-4 p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-3">
              {/* Tier 1: Free Basic */}
              <article className="flex flex-col rounded-2xl border border-card-line bg-muted/35 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-primary">{FREE_PLAN.name}</h3>
                  <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {FREE_PLAN.badge}
                  </span>
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-foreground">
                  ₹{FREE_PLAN.price}
                </div>
                <p className="text-[11px] font-medium text-muted-foreground">{FREE_PLAN.subtitle}</p>
                <ul className="mt-3 grid flex-1 gap-1.5 text-[11px] text-foreground">
                  {FREE_PLAN.features.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                      <span>{item}</span>
                    </li>
                  ))}
                  {FREE_PLAN.locked.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-muted-foreground">
                      <Lock className="mt-0.5 size-3 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button type="button" size="sm" variant="outline" disabled className="mt-4 w-full font-bold">
                  सध्या सुरू आहे
                </Button>
              </article>

              {/* Tier 2: Monthly PRO */}
              <article className="flex flex-col rounded-2xl border border-primary/35 bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-primary">{MONTHLY_PLAN_META.name}</h3>
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-foreground">
                  {MONTHLY_PLAN_META.periodLabel}
                </div>
                <p className="text-[11px] font-medium text-muted-foreground">
                  {MONTHLY_PLAN_META.subtitle}
                </p>
                <ul className="mt-3 grid flex-1 gap-1.5 text-[11px] text-foreground">
                  {MONTHLY_PLAN_META.features.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  className="mt-4 w-full font-bold"
                  onClick={() => {
                    setOpen(false);
                    openCheckout("monthly");
                  }}
                >
                  <Smartphone className="size-3.5 shrink-0" />
                  <span>मासिक PRO घ्या</span>
                </Button>
              </article>

              {/* Tier 3: Yearly PRO (Best Value) */}
              <article className="flex flex-col rounded-2xl border-2 border-gold bg-pine p-4 text-pine-foreground shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h3 className="flex items-center gap-1 text-sm font-extrabold text-gold">
                    <Crown className="size-4 shrink-0" />
                    <span>{YEARLY_PLAN_META.name}</span>
                  </h3>
                  <span className="rounded bg-gold px-2 py-0.5 text-[10px] font-extrabold text-gold-foreground">
                    {YEARLY_PLAN_META.badge}
                  </span>
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-pine-foreground">
                  {YEARLY_PLAN_META.periodLabel}
                </div>
                <p className="text-[11px] font-medium text-pine-foreground/80">
                  {YEARLY_PLAN_META.subtitle}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/15 px-2.5 py-1.5 text-[11px] font-bold text-gold">
                  <BookOpen className="size-3.5 shrink-0" />
                  <span>{YEARLY_PLAN_META.bonus}</span>
                </div>
                <ul className="mt-3 grid flex-1 gap-1.5 text-[11px] text-pine-foreground/90">
                  {YEARLY_PLAN_META.features.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  size="sm"
                  variant="gold"
                  className="mt-4 w-full font-extrabold"
                  onClick={() => {
                    setOpen(false);
                    openCheckout("annual");
                  }}
                >
                  <Crown className="size-3.5 shrink-0" />
                  <span>वार्षिक PRO घ्या</span>
                </Button>
              </article>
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
              <Link
                to="/plans"
                onClick={() => setOpen(false)}
                className="font-bold text-primary hover:underline"
              >
                संपूर्ण तुलना पहा →
              </Link>
            </div>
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
          <p className="mt-0.5 text-xs text-muted-foreground">{PRO_VIEW_ONLY_BANNER}</p>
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
      <p className="mx-auto mt-1.5 max-w-md text-sm font-semibold leading-relaxed text-foreground">
        {PRO_VIEW_ONLY_BANNER}
      </p>
      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
        {meta.desc}
      </p>
      <p className="mt-2 text-xs font-semibold text-muted-foreground">
        तुम्ही सध्या <span className="font-bold text-primary">{FREE_PLAN.name} (₹{FREE_PLAN.price})</span> वर आहात.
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
          <span>Upgrade to PRO</span>
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={() => setDemoMode(true)}>
          <Sparkles className="size-4" />
          <span>डेमोमध्ये वापरून पहा</span>
        </Button>
      </div>
    </div>
  );
}

function renderCell(val: boolean | string | undefined, tone: "green" | "amber") {
  if (val === true) {
    return (
      <span
        className={`inline-flex size-6 items-center justify-center rounded-full ${
          tone === "amber" ? "bg-tint-amber text-tint-amber-ink" : "bg-tint-green text-tint-green-ink"
        }`}
      >
        <Check className="size-3.5 stroke-[2.6]" />
      </span>
    );
  }
  if (val === false || val === undefined) {
    return (
      <span
        className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground"
        aria-label="उपलब्ध नाही"
      >
        <Lock className="size-3" />
      </span>
    );
  }
  return (
    <span className="rounded-md bg-tint-amber px-1.5 py-0.5 text-center text-[10px] font-bold leading-tight text-tint-amber-ink sm:text-[11px]">
      {val}
    </span>
  );
}

export function PlanComparisonTable() {
  const categories = Array.from(new Set(PLAN_COMPARISON.map((row) => row.category)));

  return (
    <div className="overflow-x-auto rounded-2xl border border-card-line bg-card shadow-card">
      <div className="min-w-[460px]">
        <div className="grid grid-cols-[minmax(0,1fr)_72px_84px_96px] items-center gap-2 border-b bg-pine px-3 py-3 text-xs font-extrabold text-pine-foreground sm:grid-cols-[minmax(0,1fr)_90px_110px_125px] sm:px-4 sm:text-sm">
          <div>सुविधा</div>
          <div className="text-center">
            <div>Free</div>
            <div className="text-[11px] font-semibold text-pine-foreground/80">₹0</div>
          </div>
          <div className="text-center">
            <div>मासिक PRO</div>
            <div className="text-[11px] font-semibold text-pine-foreground/85">₹99/म</div>
          </div>
          <div className="text-center text-gold">
            <div>वार्षिक PRO</div>
            <div className="text-[10px] font-bold text-gold/95">₹799/व ★</div>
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
                    className="grid grid-cols-[minmax(0,1fr)_72px_84px_96px] items-center gap-2 px-3 py-2.5 text-xs sm:grid-cols-[minmax(0,1fr)_90px_110px_125px] sm:px-4 sm:text-sm"
                  >
                    <div className="font-medium leading-snug text-foreground">{row.label}</div>
                    <div className="flex justify-center">{renderCell(row.free, "green")}</div>
                    <div className="flex justify-center">
                      {renderCell(row.monthly ?? row.pro, "amber")}
                    </div>
                    <div className="flex justify-center">
                      {renderCell(row.yearly ?? row.pro, "amber")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
