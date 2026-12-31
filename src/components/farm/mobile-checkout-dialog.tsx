import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Crown,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FREE_EBOOK_BUTTON_LABEL,
  PURCHASES,
  buildRazorpayUrl,
  type PurchaseKind,
} from "@/lib/plans";
import { supabase } from "@/integrations/supabase/client";
import { restoreFromMobileCloudNow } from "@/lib/farm/cloud-sync";
import {
  applyEbookAccess,
  applyVerifiedProStatus,
  clearPendingPayment,
  getOrCreateDeviceId,
  getStoredMobileNumber,
  normalizeIndianMobile,
  setPendingPayment,
} from "@/lib/pro";
import { restorePurchaseByMobileFn } from "@/lib/pro.functions";

type DialogState =
  | { open: false }
  | { open: true; mode: "checkout"; plan: PurchaseKind }
  | { open: true; mode: "restore" };

type MobileCheckoutContextValue = {
  openCheckout: (plan: PurchaseKind) => void;
  openRestore: () => void;
};

const MobileCheckoutContext = createContext<MobileCheckoutContextValue | null>(null);

const PLAN_META: Record<PurchaseKind, { title: string; price: number; sub: string }> = {
  monthly: {
    title: "मासिक PRO",
    price: PURCHASES.monthly.price,
    sub: "30 दिवस पूर्ण वापर · एका मोबाईलसाठी",
  },
  annual: {
    title: "वार्षिक PRO",
    price: PURCHASES.yearly.price,
    sub: "365 दिवस पूर्ण वापर + मोफत मराठी ई-बुक",
  },
  ebook: {
    title: "मराठी ई-बुक",
    price: PURCHASES.ebook.price,
    sub: "कायमचा ॲक्सेस · पेमेंट होताच लिंक उघडेल",
  },
};

export const RESTORE_ERROR_MSG: Record<string, string> = {
  not_configured: "सर्व्हर सेटअप अजून पूर्ण झालेला नाही. थोड्या वेळाने प्रयत्न करा.",
  schema_missing: "डेटाबेस अपडेट बाकी आहे. कृपया Admin शी संपर्क साधा.",
  not_found:
    "या मोबाईल नंबरवर कोणताही सक्रिय प्लॅन सापडला नाही. Razorpay वर वापरलेलाच नंबर टाका.",
  expired: "या नंबरवरील PRO प्लॅनची मुदत संपली आहे. कृपया नवीन प्लॅन सुरू करा.",
  daily_limit_reached:
    "सुरक्षेसाठी एका दिवसात जास्तीत जास्त 2 वेळाच मोबाईल बदलता येतो. उद्या पुन्हा प्रयत्न करा.",
};

export function useMobileCheckout(): MobileCheckoutContextValue {
  const ctx = useContext(MobileCheckoutContext);
  if (!ctx) {
    throw new Error("useMobileCheckout must be used inside MobileCheckoutProvider");
  }
  return ctx;
}

export function MobileCheckoutProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const [mobileInput, setMobileInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [unlockedEbook, setUnlockedEbook] = useState(false);

  const openCheckout = useCallback((plan: PurchaseKind) => {
    setUnlockedEbook(false);
    setMobileInput(getStoredMobileNumber() ?? "");
    setDialog({ open: true, mode: "checkout", plan });
  }, []);

  const openRestore = useCallback(() => {
    setUnlockedEbook(false);
    setMobileInput(getStoredMobileNumber() ?? "");
    setDialog({ open: true, mode: "restore" });
  }, []);

  const close = useCallback(() => {
    if (busy) return;
    setDialog({ open: false });
    setUnlockedEbook(false);
  }, [busy]);

  const value = useMemo<MobileCheckoutContextValue>(
    () => ({ openCheckout, openRestore }),
    [openCheckout, openRestore],
  );

  const handleCheckoutSubmit = (e: FormEvent, plan: PurchaseKind) => {
    e.preventDefault();
    const mobile = normalizeIndianMobile(mobileInput);
    if (!mobile) {
      toast.error("कृपया योग्य 10-अंकी मोबाईल नंबर टाका (उदा. 9876543210).");
      return;
    }
    setPendingPayment(mobile, plan);
    const targetUrl = buildRazorpayUrl(plan, mobile);
    window.location.assign(targetUrl);
  };

  const handleRestoreSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const mobile = normalizeIndianMobile(mobileInput);
    if (!mobile) {
      toast.error("कृपया योग्य 10-अंकी मोबाईल नंबर टाका (उदा. 9876543210).");
      return;
    }
    setBusy(true);
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await restorePurchaseByMobileFn({
        data: { mobileNumber: mobile, deviceId },
      });
      if (!res.ok) {
        toast.error(RESTORE_ERROR_MSG[res.reason] ?? RESTORE_ERROR_MSG["not_found"]);
        return;
      }
      clearPendingPayment();
      if (res.planType === "ebook") {
        applyEbookAccess(res.mobileNumber);
        setUnlockedEbook(true);
        toast.success("ई-बुक यशस्वीरित्या अनलॉक झाले!");
        return;
      }
      applyVerifiedProStatus({
        planType: res.planType,
        unlockedAt: res.unlockedAt,
        expiresAt: res.expiresAt,
        mobileNumber: res.mobileNumber,
        hasEbook: res.hasEbook,
      });
      const backupResult = await restoreFromMobileCloudNow(res.mobileNumber);
      setDialog({ open: false });
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        sessionStorage.setItem("gavranfarm:after-login", "/");
        toast.success(
          backupResult === "restored"
            ? "प्लॅन व जुना हिशोब परत आला! आता सुरक्षित बॅकअपसाठी कृपया लॉगिन करा."
            : "तुमचा PRO प्लॅन सुरू झाला आहे! डेटा सुरक्षित ठेवण्यासाठी कृपया लॉगिन करा.",
        );
        navigate({ to: "/auth", search: { plan: "pro" } });
        return;
      }
      if (backupResult === "restored") {
        toast.success(
          res.switchedDevice
            ? `प्लॅन व तुमचा जुना हिशोब परत आला! जुना मोबाईल लॉक झाला (आजचे बाकी बदल: ${res.switchesRemaining}).`
            : "प्लॅन व तुमचा जुना शेती हिशोब आपोआप परत आला!",
        );
      } else {
        toast.success(
          res.switchedDevice
            ? `प्लॅन या मोबाईलवर सुरू झाला! जुना मोबाईल लॉक झाला (आजचे बाकी बदल: ${res.switchesRemaining}).`
            : res.planType === "annual"
              ? "वार्षिक PRO सुरू झाले!"
              : "मासिक PRO सुरू झाले!",
        );
      }
    } catch {
      toast.error("तपासताना तांत्रिक अडचण आली. इंटरनेट तपासून पुन्हा प्रयत्न करा.");
    } finally {
      setBusy(false);
    }
  };

  const isCheckout = dialog.open && dialog.mode === "checkout";
  const meta = isCheckout ? PLAN_META[dialog.plan] : null;

  return (
    <MobileCheckoutContext.Provider value={value}>
      {children}
      <Dialog
        open={dialog.open}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <DialogContent className="overflow-hidden border-2 border-gold bg-card p-0 shadow-card sm:max-w-md">
          <div className="bg-pine px-5 py-4 text-pine-foreground">
            <DialogHeader className="space-y-1 text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-gold">
                {isCheckout ? (
                  dialog.plan === "annual" ? (
                    <Crown className="size-4" />
                  ) : dialog.plan === "ebook" ? (
                    <BookOpen className="size-4" />
                  ) : (
                    <Sparkles className="size-4" />
                  )
                ) : (
                  <ShieldCheck className="size-4" />
                )}
                <span>{isCheckout ? "एक-क्लिक पेमेंट" : "खरेदी परत सुरू करा"}</span>
              </div>
              <DialogTitle className="font-display text-xl font-extrabold text-pine-foreground">
                {isCheckout && meta
                  ? `${meta.title} · ₹${meta.price}`
                  : "मोबाईल नंबरने अनलॉक करा"}
              </DialogTitle>
              <DialogDescription className="text-xs text-pine-foreground/85">
                {isCheckout && meta
                  ? meta.sub
                  : "कोणताही ईमेल, पासवर्ड किंवा पेमेंट आयडी लागणार नाही."}
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-5">
            {unlockedEbook ? (
              <div className="grid gap-3 text-center">
                <p className="text-sm font-bold text-primary">
                  तुमचे मराठी ई-बुक या नंबरवर सक्रिय आहे!
                </p>
                <Button
                  asChild
                  size="xl"
                  variant="gold"
                  className="h-auto w-full whitespace-normal py-3 font-extrabold"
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
                <Button type="button" variant="outline" onClick={close}>
                  बंद करा
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  if (isCheckout) {
                    handleCheckoutSubmit(e, dialog.plan);
                  } else {
                    void handleRestoreSubmit(e);
                  }
                }}
                className="grid gap-3.5"
              >
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-primary">
                    <Smartphone className="size-4" />
                    तुमचा 10-अंकी मोबाईल नंबर
                  </span>
                  <div className="flex items-center overflow-hidden rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/30">
                    <span className="border-r bg-muted px-3 py-2.5 text-sm font-bold text-muted-foreground">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder="9876543210"
                      value={mobileInput}
                      onChange={(e) =>
                        setMobileInput(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      className="w-full bg-transparent px-3 py-2.5 text-base font-bold outline-none"
                      autoFocus
                      required
                    />
                  </div>
                </label>

                <div className="rounded-xl border border-card-line bg-muted/50 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  {isCheckout ? (
                    <>
                      <p className="font-semibold text-foreground">
                        Razorpay पेजवर हाच मोबाईल नंबर वापरा.
                      </p>
                      <p className="mt-0.5">
                        पेमेंट होताच परत ॲपवर आल्यावर तुमचा प्लॅन आपोआप सुरू होईल — पेमेंट आयडी
                        टाकायची गरज नाही.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-foreground">
                        एक मोबाईल सुरक्षा (दिवसातून फक्त 2 बदल)
                      </p>
                      <p className="mt-0.5">
                        तुमचा PRO प्लॅन आणि जुना शेती हिशोब या मोबाईलवर आपोआप परत येईल व आधीचा
                        जुना मोबाईल लॉक केला जाईल.
                      </p>
                    </>
                  )}
                </div>

                <Button
                  type="submit"
                  size="xl"
                  variant="gold"
                  disabled={busy}
                  className="w-full font-extrabold"
                >
                  {isCheckout && meta ? (
                    <>
                      <span>पेमेंट करा · ₹{meta.price}</span>
                      <ExternalLink className="size-4 shrink-0" />
                    </>
                  ) : busy ? (
                    "तपासत आहे…"
                  ) : (
                    <>
                      <ShieldCheck className="size-4 shrink-0" />
                      <span>प्लॅन परत सुरू करा</span>
                    </>
                  )}
                </Button>

                {!isCheckout ? (
                  <a
                    href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20PRO%20%E0%A4%AA%E0%A5%87%E0%A4%AE%E0%A5%87%E0%A4%82%E0%A4%9F%20%E0%A4%AA%E0%A4%B0%E0%A4%A4%20%E0%A4%B8%E0%A5%81%E0%A4%B0%E0%A5%82%20%E0%A4%95%E0%A4%B0%E0%A4%A3%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%B8%E0%A4%BE%E0%A4%A0%E0%A5%80%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    <MessageCircle className="size-3.5" />
                    अडचण येत असल्यास WhatsApp वर मदत घ्या
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDialog({ open: true, mode: "restore" })}
                    className="text-center text-xs font-semibold text-primary hover:underline"
                  >
                    आधीच पेमेंट केले आहे? मोबाईल नंबरने सुरू करा
                  </button>
                )}
              </form>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </MobileCheckoutContext.Provider>
  );
}
