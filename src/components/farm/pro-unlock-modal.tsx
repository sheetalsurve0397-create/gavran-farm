import { CheckCircle2, Crown, ExternalLink, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { FREE_EBOOK_BUTTON_LABEL, PURCHASES, type ProPlanType } from "@/lib/plans";
import { applyVerifiedProStatus, getProStatusSnapshot, hydrateProStatus } from "@/lib/pro";
import { fetchVerifiedProStatusFn } from "@/lib/pro.functions";

const UNLOCK_MESSAGES: Record<ProPlanType, { title: string; body: string }> = {
  monthly: {
    title: "मासिक PRO सुरू झाले!",
    body: "🎉 अभिनंदन! तुमचा GavRan Farm मासिक PRO प्लॅन 30 दिवसांसाठी यशस्वीरित्या सुरू झाला आहे. आता सर्व PRO सुविधा वापरा!",
  },
  annual: {
    title: "वार्षिक PRO सुरू झाले!",
    body: "👑 अभिनंदन! तुमचा GavRan Farm वार्षिक PRO प्लॅन 365 दिवसांसाठी सुरू झाला आहे. सोबतच तुमचे मोफत मराठी ई-बुक मिळवण्यासाठी खाली क्लिक करा!",
  },
};

export function ProUnlockManager() {
  const [unlockedPlan, setUnlockedPlan] = useState<ProPlanType | null>(null);

  useEffect(() => {
    hydrateProStatus();

    let cancelled = false;
    const syncFromServer = async () => {
      try {
        const before = getProStatusSnapshot();
        const res = await fetchVerifiedProStatusFn();
        if (cancelled || !res.configured || !res.subscription) return;
        const after = applyVerifiedProStatus(res.subscription);
        if (!before.isPro && after.isPro && after.planType) {
          setUnlockedPlan(after.planType);
        }
      } catch {
        // Offline or backend unavailable — keep local expiry-checked status
      }
    };

    void syncFromServer();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") void syncFromServer();
    });

    // Re-check expiry if the tab stays open across midnight
    const expiryTimer = window.setInterval(() => {
      hydrateProStatus();
    }, 60_000);

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
      window.clearInterval(expiryTimer);
    };
  }, []);

  const copy = unlockedPlan ? UNLOCK_MESSAGES[unlockedPlan] : null;
  const isAnnual = unlockedPlan === "annual";

  return (
    <Dialog
      open={unlockedPlan !== null}
      onOpenChange={(open) => {
        if (!open) setUnlockedPlan(null);
      }}
    >
      <DialogContent className="overflow-hidden border-2 border-gold bg-pine p-0 text-pine-foreground shadow-card sm:max-w-md [&>button]:text-pine-foreground/80 [&>button]:hover:text-gold">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#D9A126] via-[#F2C45A] to-[#D9A126]"
        />
        <div className="grid gap-4 p-6 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full border-2 border-gold bg-primary-deep text-gold shadow-card">
            {isAnnual ? <Crown className="size-8" /> : <Sparkles className="size-8" />}
          </div>

          <DialogHeader className="items-center space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
              <CheckCircle2 className="size-3.5" />
              GavRan Farm PRO सक्रिय
            </span>
            <DialogTitle className="font-display text-2xl font-extrabold leading-snug text-gold">
              {copy?.title}
            </DialogTitle>
            <DialogDescription className="text-base font-medium leading-relaxed text-pine-foreground/95">
              {copy?.body}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-1 grid gap-2.5">
            {isAnnual ? (
              <Button
                asChild
                size="xl"
                variant="gold"
                className="h-auto w-full whitespace-normal py-3 font-extrabold leading-snug"
              >
                <a
                  href={PURCHASES.yearly.freeEbookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{FREE_EBOOK_BUTTON_LABEL}</span>
                  <ExternalLink className="size-4 shrink-0" />
                </a>
              </Button>
            ) : null}

            <Button
              type="button"
              size="lg"
              variant={isAnnual ? "outline" : "gold"}
              onClick={() => setUnlockedPlan(null)}
              className={
                isAnnual
                  ? "w-full border-gold/40 bg-primary-deep text-pine-foreground hover:bg-primary-deep/80 hover:text-gold"
                  : "w-full font-extrabold"
              }
            >
              सर्व PRO सुविधा वापरा
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
