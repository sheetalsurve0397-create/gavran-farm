import { useNavigate } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, Crown, ExternalLink, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { FREE_EBOOK_BUTTON_LABEL, PURCHASES, type PurchaseKind } from "@/lib/plans";
import {
  applyEbookAccess,
  applyVerifiedProStatus,
  clearPendingPayment,
  ensureDefaultFreePlan,
  getOrCreateDeviceId,
  getPendingPayment,
  getProStatusSnapshot,
  getStoredMobileNumber,
  hydrateProStatus,
  isProActive,
  markDeviceLocked,
} from "@/lib/pro";
import { checkMobileProStatusFn, fetchVerifiedProStatusFn } from "@/lib/pro.functions";

const UNLOCK_MESSAGES: Record<PurchaseKind, { title: string; body: string }> = {
  monthly: {
    title: "मासिक PRO सुरू झाले!",
    body: "तुमचा GavRan Farm मासिक PRO प्लॅन 30 दिवसांसाठी या मोबाईलवर सुरू झाला आहे. आता सर्व PRO सुविधा वापरा!",
  },
  annual: {
    title: "वार्षिक PRO सुरू झाले!",
    body: "तुमचा GavRan Farm वार्षिक PRO प्लॅन 365 दिवसांसाठी सुरू झाला आहे. सोबतच तुमचे मोफत मराठी ई-बुक मिळवण्यासाठी खाली क्लिक करा!",
  },
  ebook: {
    title: "मराठी ई-बुक अनलॉक झाले!",
    body: "तुमचे पेमेंट पडताळले गेले आहे. आता खालील बटणावर क्लिक करून तुमचे संपूर्ण मराठी ई-बुक उघडा!",
  },
};

export function ProUnlockManager() {
  const navigate = useNavigate();
  const [unlockedPlan, setUnlockedPlan] = useState<PurchaseKind | null>(null);

  useEffect(() => {
    hydrateProStatus();
    ensureDefaultFreePlan();

    let cancelled = false;
    let pollTimer: number | undefined;
    let pollCount = 0;

    const checkByMobile = async () => {
      const pending = getPendingPayment();
      const mobile = pending?.mobileNumber ?? getStoredMobileNumber();
      if (!mobile) return false;

      try {
        const before = getProStatusSnapshot();
        const deviceId = getOrCreateDeviceId();
        const res = await checkMobileProStatusFn({
          data: { mobileNumber: mobile, deviceId },
        });
        if (cancelled || !res.configured || !res.schemaReady) return false;

        if (res.status === "device_mismatch") {
          markDeviceLocked(mobile);
          clearPendingPayment();
          if (before.isPro || !before.deviceLocked) {
            toast.error(
              "हा प्लॅन दुसऱ्या मोबाईलवर सुरू केला आहे, त्यामुळे हा डिव्हाइस लॉक केला आहे.",
            );
          }
          return true;
        }

        if (res.status === "active" && res.subscription) {
          const after = applyVerifiedProStatus({
            planType: res.subscription.planType,
            unlockedAt: res.subscription.unlockedAt,
            expiresAt: res.subscription.expiresAt,
            mobileNumber: res.subscription.mobileNumber,
            hasEbook: res.hasEbook,
          });
          if (pending || (!before.isPro && after.isPro)) {
            clearPendingPayment();
            const { data: sessionData } = await supabase.auth.getSession();
            if (!cancelled && !sessionData.session) {
              sessionStorage.setItem("gavranfarm:after-login", "/");
              toast.success(
                "तुमचा PRO प्लॅन सुरू झाला आहे! डेटा सुरक्षित ठेवण्यासाठी कृपया लॉगिन करा.",
              );
              navigate({ to: "/auth", search: { plan: "pro" } });
              return true;
            }
            setUnlockedPlan(res.subscription.planType);
          }
          return true;
        }

        if (res.status === "ebook_only") {
          const hadEbook = before.hasEbook;
          applyEbookAccess(mobile);
          if (pending?.plan === "ebook" || (!hadEbook && res.hasEbook)) {
            clearPendingPayment();
            setUnlockedPlan("ebook");
          }
          return true;
        }

        if (res.status === "expired") {
          clearPendingPayment();
          return true;
        }
      } catch {
        // Offline or server unavailable — keep local expiry-checked status
      }
      return false;
    };

    const syncLegacyAuth = async () => {
      try {
        const before = getProStatusSnapshot();
        if (isProActive(before)) return;
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;
        const res = await fetchVerifiedProStatusFn();
        if (cancelled || !res.configured || !res.subscription) return;
        const after = applyVerifiedProStatus(res.subscription);
        if (!before.isPro && after.isPro && after.planType) {
          setUnlockedPlan(after.planType);
        }
      } catch {
        // Ignore offline errors
      }
    };

    const startPendingPolling = () => {
      if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
        pollTimer = undefined;
      }
      if (!getPendingPayment()) return;
      pollCount = 0;
      pollTimer = window.setInterval(async () => {
        pollCount += 1;
        const resolved = await checkByMobile();
        if (resolved || pollCount >= 30 || !getPendingPayment()) {
          if (pollTimer !== undefined) {
            window.clearInterval(pollTimer);
            pollTimer = undefined;
          }
        }
      }, 4000);
    };

    void checkByMobile().then((resolved) => {
      if (!resolved) {
        startPendingPolling();
        void syncLegacyAuth();
      }
    });

    const onFocusOrVisible = () => {
      if (document.visibilityState === "hidden") return;
      void checkByMobile();
      if (getPendingPayment() && pollTimer === undefined) {
        startPendingPolling();
      }
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") void syncLegacyAuth();
    });

    // Periodically check expiry and single-device lock if tab stays open
    const periodicTimer = window.setInterval(() => {
      hydrateProStatus();
      void checkByMobile();
    }, 60_000);

    return () => {
      cancelled = true;
      if (pollTimer !== undefined) window.clearInterval(pollTimer);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      sub.subscription.unsubscribe();
      window.clearInterval(periodicTimer);
    };
  }, [navigate]);

  const copy = unlockedPlan ? UNLOCK_MESSAGES[unlockedPlan] : null;
  const isAnnual = unlockedPlan === "annual";
  const isEbook = unlockedPlan === "ebook";
  const showEbookButton = isAnnual || isEbook;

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
            {isAnnual ? (
              <Crown className="size-8" />
            ) : isEbook ? (
              <BookOpen className="size-8" />
            ) : (
              <Sparkles className="size-8" />
            )}
          </div>

          <DialogHeader className="items-center space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
              <CheckCircle2 className="size-3.5" />
              {isEbook ? "ई-बुक सक्रिय" : "GavRan Farm PRO सक्रिय"}
            </span>
            <DialogTitle className="font-display text-2xl font-extrabold leading-snug text-gold">
              {copy?.title}
            </DialogTitle>
            <DialogDescription className="text-base font-medium leading-relaxed text-pine-foreground/95">
              {copy?.body}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-1 grid gap-2.5">
            {showEbookButton ? (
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
              variant={showEbookButton ? "outline" : "gold"}
              onClick={() => setUnlockedPlan(null)}
              className={
                showEbookButton
                  ? "w-full border-gold/40 bg-primary-deep text-pine-foreground hover:bg-primary-deep/80 hover:text-gold"
                  : "w-full font-extrabold"
              }
            >
              {isEbook ? "बंद करा" : "सर्व PRO सुविधा वापरा"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
