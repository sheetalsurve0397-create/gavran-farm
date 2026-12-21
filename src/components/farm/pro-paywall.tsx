import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Check,
  Crown,
  ExternalLink,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/farm/dates";
import { setDemoMode } from "@/lib/farm/store";
import { PURCHASES } from "@/lib/plans";
import { useProStatus } from "@/lib/pro";

export function ProPaywall() {
  const pro = useProStatus();

  return (
    <div className="mx-auto grid max-w-2xl gap-5 py-2 animate-rise">
      <section className="overflow-hidden rounded-3xl border-2 border-gold bg-pine p-5 text-pine-foreground shadow-card sm:p-7">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="grid size-14 place-items-center rounded-full border-2 border-gold bg-primary-deep text-gold shadow-card">
            {pro.isExpired ? <AlertTriangle className="size-7" /> : <Lock className="size-7" />}
          </div>

          <h1 className="font-display text-2xl font-extrabold leading-snug text-gold sm:text-3xl">
            {pro.isExpired
              ? "तुमचा PRO प्लॅन संपला आहे"
              : "GavRan Farm Smart Tracker"}
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-pine-foreground/90 sm:text-base">
            {pro.isExpired
              ? `तुमचा ${pro.planType === "annual" ? "वार्षिक" : "मासिक"} प्लॅन${pro.expiresAt ? ` ${formatDate(pro.expiresAt.slice(0, 10))} रोजी` : ""} संपला आहे. सर्व नोंदी व हिशोब पुन्हा उघडण्यासाठी प्लॅन सुरू करा.`
              : "अंडी, खाद्य, बॅच, लसीकरण आणि उधारीचा पूर्ण हिशोब ठेवण्यासाठी PRO प्लॅन घ्या. प्लॅन घेतल्यावरच ॲप अनलॉक होते."}
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <article className="flex flex-col rounded-2xl border border-white/15 bg-primary-deep p-4">
            <h2 className="text-base font-bold text-pine-foreground">मासिक PRO</h2>
            <p className="mt-1 font-display text-3xl font-extrabold text-pine-foreground">
              ₹{PURCHASES.monthly.price}
              <span className="text-sm font-semibold text-pine-foreground/75">/महिना</span>
            </p>
            <p className="mt-1 text-xs text-pine-foreground/75">30 दिवस पूर्ण वापर</p>
            <Button
              asChild
              variant="outline"
              className="mt-4 w-full border-gold/40 bg-card text-primary hover:bg-tint-green"
            >
              <a href={PURCHASES.monthly.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                मासिक PRO घ्या
              </a>
            </Button>
          </article>

          <article className="flex flex-col rounded-2xl border-2 border-gold bg-card p-4 text-card-foreground shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-base font-bold text-primary">
                <Crown className="size-4 text-gold-deep" />
                वार्षिक PRO
              </h2>
              <span className="rounded-md bg-tint-amber px-2 py-0.5 text-[11px] font-bold text-tint-amber-ink">
                सर्वात लोकप्रिय
              </span>
            </div>
            <p className="mt-1 font-display text-3xl font-extrabold text-primary">
              ₹{PURCHASES.yearly.price}
              <span className="text-sm font-semibold text-muted-foreground">/वर्ष</span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-tint-green-ink">
              <Check className="size-3.5" />
              365 दिवस + मोफत मराठी ई-बुक
            </p>
            <Button asChild variant="gold" className="mt-4 w-full font-extrabold">
              <a href={PURCHASES.yearly.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                वार्षिक PRO घ्या
              </a>
            </Button>
          </article>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <Button
            asChild
            variant="outline"
            className="border-gold/50 bg-primary-deep text-gold hover:bg-primary-deep/80 hover:text-gold"
          >
            <Link to="/plans">
              <ShieldCheck />
              पेमेंट केले? Payment ID पडताळा
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setDemoMode(true)}
            className="border-white/25 bg-white/10 text-pine-foreground hover:bg-white/20 hover:text-pine-foreground"
          >
            <Sparkles />
            नमुना डेटासह पहा (Demo)
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-pine-foreground/85">
          <Link to="/demo" className="font-semibold text-gold hover:underline">
            मोफत सराव डेमो (Interactive Coach)
          </Link>
          <span>·</span>
          <Link
            to="/auth"
            onClick={() => sessionStorage.setItem("gavranfarm:after-login", "/plans")}
            className="font-semibold text-pine-foreground hover:underline"
          >
            लॉगिन / माझे खाते
          </Link>
        </div>
      </section>
    </div>
  );
}
