import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Crown,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { UserGuide } from "@/components/site/user-guide";
import { formatDate } from "@/lib/farm/dates";
import { FREE_EBOOK_BUTTON_LABEL, PURCHASES } from "@/lib/plans";
import { applyVerifiedProStatus, isAnnualProActive, useProStatus } from "@/lib/pro";
import { verifyRazorpayPaymentFn } from "@/lib/pro.functions";

const DESCRIPTION =
  "GavRan Farm PRO: ₹99/महिना, ₹799/वर्ष आणि मोफत ई-बुक. ई-बुक स्वतंत्रपणे ₹99; झलक आणि सुरक्षित खरेदी लिंक्स.";
export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "PRO प्लॅन्स आणि ई-बुक | GavRan Farm" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "PRO प्लॅन्स आणि ई-बुक | GavRan Farm" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plans,
});

const VERIFY_ERROR_MSG: Record<string, string> = {
  invalid_id: "कृपया योग्य Razorpay Payment ID टाका (उदा. pay_xxxxxxxx).",
  not_configured: "बॅकएंड Razorpay पडताळणी अजून या सर्व्हरवर सेट केलेली नाही.",
  not_found: "हा Payment ID Razorpay वर सापडला नाही.",
  not_paid: "हे पेमेंट अजून पूर्ण (captured) झालेले नाही.",
  invalid_amount: "या पेमेंटची रक्कम ₹99 किंवा ₹799 प्लॅनशी जुळत नाही.",
  unauthorized: "पेमेंट खात्याशी जोडण्यासाठी कृपया आधी लॉगिन करा.",
  already_claimed: "हा Payment ID आधीच दुसऱ्या खात्याशी जोडलेला आहे.",
  api_error: "पडताळणी करताना तांत्रिक अडचण आली. थोड्या वेळाने पुन्हा प्रयत्न करा.",
};

function Plans() {
  const pro = useProStatus();
  const isAnnualPro = isAnnualProActive(pro);
  const [paymentId, setPaymentId] = useState("");
  const [verifying, setVerifying] = useState(false);

  const handleVerifyPayment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = paymentId.trim();
    if (!/^pay_[A-Za-z0-9]{6,32}$/.test(trimmed)) {
      toast.error(VERIFY_ERROR_MSG["invalid_id"]);
      return;
    }
    setVerifying(true);
    try {
      const res = await verifyRazorpayPaymentFn({ data: { paymentId: trimmed } });
      if (!res.ok) {
        toast.error(VERIFY_ERROR_MSG[res.reason] ?? VERIFY_ERROR_MSG["api_error"]);
        return;
      }
      applyVerifiedProStatus({
        planType: res.planType,
        unlockedAt: res.unlockedAt,
        expiresAt: res.expiresAt,
      });
      setPaymentId("");
      toast.success(
        res.planType === "annual"
          ? "पेमेंट पडताळले! वार्षिक PRO सुरू झाले."
          : "पेमेंट पडताळले! मासिक PRO सुरू झाले.",
      );
    } catch {
      toast.error(VERIFY_ERROR_MSG["api_error"]);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="grid gap-5">
      <PageTitle title="माझे खाते व प्लॅन" sub="GavRan Farm PRO" />
      {pro.isPro && !pro.isExpired ? (
        <div className="grid gap-3 rounded-2xl border-2 border-gold bg-pine p-5 text-pine-foreground shadow-card">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-gold text-gold-foreground">
              <Crown className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-gold">
                <CheckCircle2 className="size-4" />
                <span>{isAnnualPro ? "वार्षिक PRO सक्रिय" : "मासिक PRO सक्रिय"}</span>
                {pro.verifiedByServer ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-gold/20 px-2 py-0.5 text-[11px] font-bold text-gold">
                    <ShieldCheck className="size-3" />
                    पडताळलेले
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-pine-foreground/85">
                तुमच्या GavRan Farm PRO च्या सर्व सुविधा सुरू आहेत.
                {pro.unlockedAt ? ` · सुरू: ${formatDate(pro.unlockedAt.slice(0, 10))}` : ""}
                {pro.expiresAt ? ` · मुदत: ${formatDate(pro.expiresAt.slice(0, 10))}` : ""}
                {pro.daysRemaining != null ? ` (${pro.daysRemaining} दिवस बाकी)` : ""}
              </p>
            </div>
          </div>
          {isAnnualPro ? (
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
      ) : pro.isExpired ? (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-tint-rose p-4 text-sm text-tint-rose-ink">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold">
              तुमचा {pro.planType === "annual" ? "वार्षिक" : "मासिक"} PRO प्लॅन संपला आहे
            </div>
            <p className="mt-0.5 text-xs">
              {pro.expiresAt ? `मुदत समाप्त: ${formatDate(pro.expiresAt.slice(0, 10))} · ` : ""}
              पुन्हा सुरू करण्यासाठी खालीलपैकी प्लॅन निवडा.
            </p>
          </div>
        </div>
      ) : (
        <div className="border-b pb-4 text-sm text-muted-foreground">
          PRO प्लॅन सक्रिय केल्यावरच ॲपच्या सर्व सुविधा अनलॉक होतात.
        </div>
      )}

      <div className="grid gap-3">
        {[
          {
            name: "मासिक PRO",
            price: `₹${PURCHASES.monthly.price}/महिना`,
            duration: "30 दिवस वैधता",
            url: PURCHASES.monthly.url,
            annual: false,
          },
          {
            name: "वार्षिक PRO",
            price: `₹${PURCHASES.yearly.price}/वर्ष`,
            duration: "365 दिवस वैधता",
            url: PURCHASES.yearly.url,
            annual: true,
          },
        ].map((p) => (
          <article
            key={p.name}
            className={`rounded-lg border p-5 shadow-card ${p.annual ? "border-gold bg-pine text-pine-foreground" : "border-card-line bg-card"}`}
          >
            <h2 className={`text-lg font-bold ${p.annual ? "text-gold" : "text-primary"}`}>
              {p.name}
            </h2>
            <p className="mt-2 text-3xl font-extrabold">{p.price}</p>
            <p className={`mt-1 text-xs ${p.annual ? "text-pine-foreground/80" : "text-muted-foreground"}`}>
              {p.duration}
            </p>
            {p.annual ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-gold">
                <Check className="size-4" />
                मोफत ई-बुक
              </p>
            ) : null}
            <Button asChild variant={p.annual ? "gold" : "default"} className="mt-4 w-full">
              <a href={p.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                {p.annual ? "वार्षिक PRO घ्या" : "मासिक PRO घ्या"}
              </a>
            </Button>
          </article>
        ))}

        <article className="rounded-lg border border-card-line bg-card p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
            <BookOpen className="size-5" />
            ई-बुक
          </h2>
          <p className="mt-2 text-3xl font-extrabold">₹{PURCHASES.ebook.price}</p>
          <div className="mt-4 grid gap-2">
            <Button asChild variant="gold">
              <a href={PURCHASES.ebook.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                ई-बुक खरेदी करा (₹99)
              </a>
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
          title="पेमेंट पडताळणी"
          sub="पेमेंट केल्यानंतर मिळालेला Razorpay Payment ID (उदा. pay_...) टाकून प्लॅन पक्का करा"
        />
        <form onSubmit={handleVerifyPayment} className="grid gap-2 sm:flex">
          <input
            type="text"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
            placeholder="pay_XXXXXXXXXXXXXX"
            className="field flex-1"
            autoComplete="off"
          />
          <Button type="submit" disabled={verifying} className="shrink-0">
            <ShieldCheck />
            {verifying ? "तपासत आहे…" : "पडताळा"}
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