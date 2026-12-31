import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Crown,
  ExternalLink,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  RESTORE_ERROR_MSG,
  useMobileCheckout,
} from "@/components/farm/mobile-checkout-dialog";
import { PlanComparisonTable } from "@/components/farm/upgrade-prompt";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { UserGuide } from "@/components/site/user-guide";
import { formatDate } from "@/lib/farm/dates";
import { supabase } from "@/integrations/supabase/client";
import { restoreFromMobileCloudNow } from "@/lib/farm/cloud-sync";
import {
  FREE_EBOOK_BUTTON_LABEL,
  FREE_PLAN,
  MONTHLY_PLAN_META,
  PURCHASES,
  YEARLY_PLAN_META,
  type PurchaseKind,
} from "@/lib/plans";
import {
  applyEbookAccess,
  applyVerifiedProStatus,
  clearPendingPayment,
  getOrCreateDeviceId,
  getStoredMobileNumber,
  hasEbookAccess,
  isAnnualProActive,
  isProActive,
  normalizeIndianMobile,
  useIsAdmin,
  useProStatus,
  useUserPlan,
} from "@/lib/pro";
import { restorePurchaseByMobileFn } from "@/lib/pro.functions";
import { useLang } from "@/lib/i18n";
import { buildPageHead } from "@/lib/seo";

const DESCRIPTION =
  "GavRan Farm प्लॅन्स: मोफत बेसिक (₹0), मासिक PRO (₹99/महिना) आणि वार्षिक PRO (₹799/वर्ष + मोफत ई-बुक). स्वतंत्र मराठी ई-बुक ₹99. Compare Free Basic & PRO poultry tracker plans.";
export const Route = createFileRoute("/plans")({
  head: () =>
    buildPageHead({
      title: "PRO प्लॅन्स | Free Basic & PRO Plans, ई-बुक (₹99) · GavRan Farm",
      description: DESCRIPTION,
      path: "/plans",
      keywords:
        "GavRan Farm PRO प्लॅन्स, Free Basic Plan, poultry tracker pricing, ₹99 monthly ₹799 yearly, Marathi e-book free",
    }),
  component: Plans,
});

function Plans() {
  const navigate = useNavigate();
  const lang = useLang();
  const pro = useProStatus();
  const isAdmin = useIsAdmin();
  const activePlan = useUserPlan();
  const proActive = isProActive(pro);
  const { openCheckout } = useMobileCheckout();
  const isAnnualPro = isAnnualProActive(pro);
  const canReadEbook = hasEbookAccess(pro);
  const [restoreMobile, setRestoreMobile] = useState("");
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    setRestoreMobile(getStoredMobileNumber() ?? "");
  }, []);

  const handleRestore = async (e: FormEvent) => {
    e.preventDefault();
    const mobile = normalizeIndianMobile(restoreMobile);
    if (!mobile) {
      toast.error("कृपया योग्य 10-अंकी मोबाईल नंबर टाका.");
      return;
    }
    setRestoring(true);
    try {
      const res = await restorePurchaseByMobileFn({
        data: { mobileNumber: mobile, deviceId: getOrCreateDeviceId() },
      });
      if (!res.ok) {
        toast.error(RESTORE_ERROR_MSG[res.reason] ?? RESTORE_ERROR_MSG["not_found"]);
        return;
      }
      clearPendingPayment();
      if (res.planType === "ebook") {
        applyEbookAccess(res.mobileNumber);
        toast.success("तुमचे मराठी ई-बुक अनलॉक झाले! वरचे बटण दाबून उघडा.");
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
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        sessionStorage.setItem("gavranfarm:after-login", "/");
        toast.success(
          backupResult === "restored"
            ? lang === "en"
              ? "Plan & records restored! Please sign in to sync your data."
              : lang === "hi"
                ? "प्लान और पुराना हिसाब वापस आ गया! डेटा सुरक्षित रखने के लिए कृपया लॉगिन करें।"
                : "प्लॅन व जुना हिशोब परत आला! डेटा सुरक्षित ठेवण्यासाठी कृपया लॉगिन करा."
            : lang === "en"
              ? "Your PRO plan is active! Please sign in to continue."
              : lang === "hi"
                ? "आपका PRO प्लान सक्रिय है! जारी रखने के लिए कृपया लॉगिन करें।"
                : "तुमचा PRO प्लॅन सुरू झाला आहे! डेटा सुरक्षित ठेवण्यासाठी कृपया लॉगिन करा.",
        );
        navigate({ to: "/auth", search: { plan: "pro" } });
        return;
      }
      if (backupResult === "restored") {
        toast.success(
          res.switchedDevice
            ? lang === "en"
              ? `Plan & records restored! Previous mobile locked (switches left today: ${res.switchesRemaining}).`
              : lang === "hi"
                ? `प्लान और पुराना हिसाब वापस आ गया! पुराना मोबाइल लॉक हुआ (आज शेष बदलाव: ${res.switchesRemaining})।`
                : `प्लॅन व तुमचा जुना हिशोब परत आला! जुना मोबाईल लॉक झाला (आजचे बाकी बदल: ${res.switchesRemaining}).`
            : lang === "en"
              ? "Your plan and past farm records were restored automatically!"
              : lang === "hi"
                ? "आपका प्लान और पुराना फार्म हिसाब अपने आप वापस आ गया!"
                : "प्लॅन व तुमचा जुना शेती हिशोब आपोआप परत आला!",
        );
      } else {
        toast.success(
          res.switchedDevice
            ? lang === "en"
              ? `Plan activated on this phone! Previous mobile locked (switches left today: ${res.switchesRemaining}).`
              : lang === "hi"
                ? `प्लान इस मोबाइल पर चालू हुआ! पुराना मोबाइल लॉक हुआ (आज शेष बदलाव: ${res.switchesRemaining})।`
                : `प्लॅन या मोबाईलवर सुरू झाला! जुना मोबाईल लॉक झाला (आजचे बाकी बदल: ${res.switchesRemaining}).`
            : res.planType === "annual"
              ? lang === "en"
                ? "Annual PRO activated!"
                : lang === "hi"
                  ? "वार्षिक PRO शुरू हो गया!"
                  : "वार्षिक PRO सुरू झाले!"
              : lang === "en"
                ? "Monthly PRO activated!"
                : lang === "hi"
                  ? "मासिक PRO शुरू हो गया!"
                  : "मासिक PRO सुरू झाले!",
        );
      }
    } catch {
      toast.error("तपासताना तांत्रिक अडचण आली. थोड्या वेळाने पुन्हा प्रयत्न करा.");
    } finally {
      setRestoring(false);
    }
  };

  const proPlans: {
    kind: PurchaseKind;
    name: string;
    price: string;
    duration: string;
    annual: boolean;
    features: readonly string[];
  }[] = [
    {
      kind: "monthly",
      name: MONTHLY_PLAN_META.name,
      price: MONTHLY_PLAN_META.periodLabel,
      duration: MONTHLY_PLAN_META.subtitle,
      annual: false,
      features: MONTHLY_PLAN_META.features,
    },
    {
      kind: "annual",
      name: YEARLY_PLAN_META.name,
      price: YEARLY_PLAN_META.periodLabel,
      duration: YEARLY_PLAN_META.subtitle,
      annual: true,
      features: YEARLY_PLAN_META.features,
    },
  ];

  return (
    <div className="grid gap-5">
      <PageTitle title="प्लॅन्स आणि ई-बुक" sub="GavRan Farm PRO · एक-क्लिक मोबाईल अनलॉक" />

      {pro.isPro && !pro.isExpired ? (
        <div className="grid gap-3 rounded-2xl border-2 border-gold bg-pine p-5 text-pine-foreground shadow-card">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-gold text-gold-foreground">
              <Crown className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-gold">
                <CheckCircle2 className="size-4" />
                <span data-no-translate={isAdmin ? true : undefined}>
                  {isAdmin
                    ? lang === "en"
                      ? "Admin · All PRO Features Unlocked"
                      : lang === "hi"
                        ? "Admin · सभी PRO सुविधाएं अनलॉक"
                        : "Admin · सर्व PRO सुविधा अनलॉक"
                    : isAnnualPro
                      ? "वार्षिक PRO सक्रिय"
                      : "मासिक PRO सक्रिय"}
                </span>
                {!isAdmin && pro.verifiedByServer ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-gold/20 px-2 py-0.5 text-[11px] font-bold text-gold">
                    <ShieldCheck className="size-3" />
                    एक मोबाईल सुरक्षा
                  </span>
                ) : null}
              </div>
              <p data-no-translate className="text-xs text-pine-foreground/85">
                {isAdmin
                  ? lang === "en"
                    ? "Verified admin account · All locks and e-book access unlocked."
                    : lang === "hi"
                      ? "सत्यापित एडमिन खाता · सभी लॉक और ई-बुक अनलॉक हैं।"
                      : "पडताळलेले Admin खाते · सर्व लॉक व ई-बुक उघडलेले आहेत."
                  : (
                      <>
                        {pro.mobileNumber
                          ? `${lang === "en" ? "Mobile" : lang === "hi" ? "मोबाइल" : "मोबाईल"}: +91 ${pro.mobileNumber} · `
                          : ""}
                        {pro.unlockedAt
                          ? `${lang === "en" ? "Started" : lang === "hi" ? "शुरू" : "सुरू"}: ${formatDate(pro.unlockedAt.slice(0, 10))}`
                          : ""}
                        {pro.expiresAt
                          ? ` · ${lang === "en" ? "Valid till" : lang === "hi" ? "वैधता" : "मुदत"}: ${formatDate(pro.expiresAt.slice(0, 10))}`
                          : ""}
                        {pro.daysRemaining != null
                          ? lang === "en"
                            ? ` (${pro.daysRemaining} days left)`
                            : lang === "hi"
                              ? ` (${pro.daysRemaining} दिन शेष)`
                              : ` (${pro.daysRemaining} दिवस बाकी)`
                          : ""}
                      </>
                    )}
              </p>
            </div>
          </div>
          {canReadEbook ? (
            <Button
              asChild
              variant="gold"
              className="h-auto w-full whitespace-normal py-3 font-extrabold leading-snug"
            >
              <a href={PURCHASES.yearly.freeEbookUrl} target="_blank" rel="noopener noreferrer">
                <span>{FREE_EBOOK_BUTTON_LABEL}</span>
                <ExternalLink className="size-4 shrink-0" />
              </a>
            </Button>
          ) : null}
        </div>
      ) : pro.deviceLocked ? (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-tint-rose p-4 text-sm text-tint-rose-ink">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold">हा प्लॅन दुसऱ्या मोबाईलवर सुरू केला आहे</div>
            <p className="mt-0.5 text-xs">
              सुरक्षेसाठी हा मोबाईल लॉक केला आहे. या मोबाईलवर परत आणण्यासाठी खाली तुमचा
              मोबाईल नंबर टाकून प्लॅन सुरू करा.
            </p>
          </div>
        </div>
      ) : pro.isExpired ? (
        <div
          data-no-translate
          className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-tint-rose p-4 text-sm text-tint-rose-ink"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold">
              {lang === "en"
                ? `Your ${pro.planType === "annual" ? "Annual" : "Monthly"} PRO plan has expired`
                : lang === "hi"
                  ? `आपका ${pro.planType === "annual" ? "वार्षिक" : "मासिक"} PRO प्लान समाप्त हो गया है`
                  : `तुमचा ${pro.planType === "annual" ? "वार्षिक" : "मासिक"} PRO प्लॅन संपला आहे`}
            </div>
            <p className="mt-0.5 text-xs">
              {pro.expiresAt
                ? `${lang === "en" ? "Expired on" : lang === "hi" ? "समाप्त तिथि" : "मुदत समाप्त"}: ${formatDate(pro.expiresAt.slice(0, 10))} · `
                : ""}
              {lang === "en"
                ? "Choose a plan below to renew."
                : lang === "hi"
                  ? "फिर से शुरू करने के लिए नीचे से प्लान चुनें।"
                  : "पुन्हा सुरू करण्यासाठी खालीलपैकी प्लॅन निवडा."}
            </p>
          </div>
        </div>
      ) : canReadEbook ? (
        <div className="grid gap-2.5 rounded-2xl border-2 border-gold bg-pine p-4 text-pine-foreground shadow-card">
          <div className="flex items-center gap-2 text-sm font-extrabold text-gold">
            <CheckCircle2 className="size-4" />
            <span>तुमचे मराठी ई-बुक सक्रिय आहे!</span>
          </div>
          <Button
            asChild
            variant="gold"
            className="h-auto w-full whitespace-normal py-2.5 font-extrabold"
          >
            <a href={PURCHASES.yearly.freeEbookUrl} target="_blank" rel="noopener noreferrer">
              <span>{FREE_EBOOK_BUTTON_LABEL}</span>
              <ExternalLink className="size-4 shrink-0" />
            </a>
          </Button>
        </div>
      ) : (
        <div className="border-b pb-4 text-sm text-muted-foreground">
          फक्त 10-अंकी मोबाईल नंबर टाकून पेमेंट करा — ईमेल किंवा पासवर्ड लागणार नाही.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        <article
          className={`flex flex-col rounded-2xl border p-5 shadow-card ${activePlan === "free" ? "border-primary bg-tint-green/35" : "border-card-line bg-card"}`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-primary">{FREE_PLAN.name}</h2>
            {activePlan === "free" ? (
              <span className="rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                {FREE_PLAN.badge}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-3xl font-extrabold text-foreground">₹{FREE_PLAN.price}</p>
          <p className="mt-1 text-xs text-muted-foreground">{FREE_PLAN.subtitle}</p>
          <ul className="mt-3 grid flex-1 gap-1.5 text-xs text-foreground">
            {FREE_PLAN.features.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                <span>{item}</span>
              </li>
            ))}
            {FREE_PLAN.locked.map((item) => (
              <li key={item} className="flex items-start gap-1.5 text-muted-foreground">
                <Lock className="mt-0.5 size-3.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Button type="button" variant="outline" disabled className="mt-4 w-full font-bold">
            {activePlan === "free" ? "सध्या सुरू आहे" : `${FREE_PLAN.name} (₹${FREE_PLAN.price})`}
          </Button>
        </article>

        {proPlans.map((p) => {
          const isCurrent = proActive && activePlan === p.kind;
          return (
            <article
              key={p.name}
              className={`flex flex-col rounded-2xl border p-5 shadow-card ${p.annual ? "border-2 border-gold bg-pine text-pine-foreground" : "border-card-line bg-card"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className={`text-lg font-bold ${p.annual ? "text-gold" : "text-primary"}`}>
                  {p.name}
                </h2>
                {isCurrent ? (
                  <span className="rounded-md bg-gold px-2 py-0.5 text-[10px] font-bold text-gold-foreground">
                    सध्याचा प्लॅन
                  </span>
                ) : p.annual ? (
                  <span className="rounded-md bg-gold px-2 py-0.5 text-[10px] font-extrabold text-gold-foreground">
                    {YEARLY_PLAN_META.badge}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-3xl font-extrabold">{p.price}</p>
              <p
                className={`mt-1 text-xs ${p.annual ? "text-pine-foreground/80" : "text-muted-foreground"}`}
              >
                {p.duration}
              </p>
              {p.annual ? (
                <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/15 px-3 py-1.5 text-xs font-bold text-gold">
                  <BookOpen className="size-3.5 shrink-0" />
                  <span>{YEARLY_PLAN_META.bonus}</span>
                </div>
              ) : null}
              <ul
                className={`mt-3 grid flex-1 gap-1.5 text-xs ${p.annual ? "text-pine-foreground/90" : "text-foreground"}`}
              >
                {p.features.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <Check
                      className={`mt-0.5 size-3.5 shrink-0 ${p.annual ? "text-gold" : "text-success"}`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Button
                type="button"
                variant={p.annual ? "gold" : "default"}
                onClick={() => openCheckout(p.kind)}
                className="mt-4 w-full font-bold"
              >
                <Smartphone />
                {isCurrent
                  ? "मुदत वाढवा"
                  : p.annual
                    ? "वार्षिक PRO घ्या"
                    : "मासिक PRO घ्या"}
              </Button>
            </article>
          );
        })}
      </div>

      <section className="grid gap-2.5">
        <SectionHeader
          title="मोफत vs PRO तुलना"
          sub="तुमच्या फार्मसाठी योग्य प्लॅन निवडा"
        />
        <PlanComparisonTable />
      </section>

      <div className="grid gap-3">

        <article className="rounded-lg border border-card-line bg-card p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
            <BookOpen className="size-5" />
            मराठी ई-बुक
          </h2>
          <p className="mt-2 text-3xl font-extrabold">₹{PURCHASES.ebook.price}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            फक्त ई-बुकसाठी एक-क्लिक पेमेंट · कायमचा ॲक्सेस
          </p>
          <div className="mt-4 grid gap-2">
            <Button type="button" variant="gold" onClick={() => openCheckout("ebook")}>
              <Smartphone />
              ई-बुक खरेदी करा (₹99)
            </Button>
            <Button asChild variant="outline">
              <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                <BookOpen />
                ई-बुक झलक
              </a>
            </Button>
          </div>
        </article>
      </div>

      <Panel>
        <SectionHeader
          title="आधीच पेमेंट केले? प्लॅन परत सुरू करा"
          sub="तुमचा 10-अंकी मोबाईल नंबर टाका — प्लॅन आणि जुना शेती हिशोब या मोबाईलवर आपोआप परत येईल (दिवसातून फक्त 2 बदल)."
        />
        <form onSubmit={handleRestore} className="grid gap-2 sm:flex">
          <div className="flex flex-1 items-center overflow-hidden rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/30">
            <span className="border-r bg-muted px-3 py-2 text-sm font-bold text-muted-foreground">
              +91
            </span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={restoreMobile}
              onChange={(e) => setRestoreMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="9876543210"
              className="w-full bg-transparent px-3 py-2 text-sm font-bold outline-none"
              autoComplete="tel-national"
            />
          </div>
          <Button type="submit" disabled={restoring} className="shrink-0">
            <ShieldCheck />
            {restoring ? "तपासत आहे…" : "प्लॅन अनलॉक करा"}
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span>पेमेंट झाले पण अनलॉक झाले नाही?</span>
          <a
            href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20PRO%20%E0%A4%AA%E0%A5%87%E0%A4%AE%E0%A5%87%E0%A4%82%E0%A4%9F%20%E0%A4%9D%E0%A4%BE%E0%A4%B2%E0%A5%87%20%E0%A4%86%E0%A4%B9%E0%A5%87%2C%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
          >
            <MessageCircle className="size-3.5" />
            WhatsApp वर मदत घ्या
          </a>
        </div>
      </Panel>

      <div className="border-t pt-4">
        <UserGuide />
      </div>
    </div>
  );
}