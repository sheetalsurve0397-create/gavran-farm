import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Check, CheckCircle2, Crown, ExternalLink, GraduationCap } from "lucide-react";
import { PageTitle } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { UserGuide } from "@/components/site/user-guide";
import { formatDate } from "@/lib/farm/dates";
import { FREE_EBOOK_BUTTON_LABEL, PURCHASES } from "@/lib/plans";
import { useProStatus } from "@/lib/pro";

const DESCRIPTION = "GavRan Farm PRO: ₹99/महिना, ₹799/वर्ष आणि मोफत ई-बुक. ई-बुक स्वतंत्रपणे ₹99; झलक आणि सुरक्षित खरेदी लिंक्स.";
export const Route = createFileRoute("/plans")({
  head: () => ({ meta: [
    { title: "PRO प्लॅन्स आणि ई-बुक | GavRanFarm" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "PRO प्लॅन्स आणि ई-बुक | GavRanFarm" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Plans,
});

function Plans() {
  const pro = useProStatus();
  const isAnnualPro = pro.isPro && pro.planType === "annual";
  return <div className="grid gap-5">
    <PageTitle title="माझे खाते व प्लॅन" sub="GavRan Farm PRO" />
    {pro.isPro ? (
      <div className="grid gap-3 rounded-2xl border-2 border-gold bg-pine p-5 text-pine-foreground shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-gold text-gold-foreground">
            <Crown className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-gold">
              <CheckCircle2 className="size-4" />
              <span>{isAnnualPro ? "वार्षिक PRO सक्रिय" : "मासिक PRO सक्रिय"}</span>
            </div>
            <p className="text-xs text-pine-foreground/85">
              तुमच्या GavRan Farm PRO च्या सर्व सुविधा सुरू आहेत.
              {pro.unlockedAt ? ` · सुरू तारीख: ${formatDate(pro.unlockedAt.slice(0, 10))}` : ""}
            </p>
          </div>
        </div>
        {isAnnualPro ? (
          <Button asChild variant="gold" className="h-auto w-full whitespace-normal py-3 font-extrabold leading-snug">
            <a href={PURCHASES.yearly.freeEbookUrl} target="_blank" rel="noopener noreferrer">
              <span>{FREE_EBOOK_BUTTON_LABEL}</span>
              <ExternalLink className="size-4 shrink-0" />
            </a>
          </Button>
        ) : null}
      </div>
    ) : (
      <div className="border-b pb-4 text-sm text-muted-foreground">१५ दिवस मोफत चाचणी</div>
    )}
    <div className="grid gap-3">
      {([
        { name: "मासिक PRO", price: `₹${PURCHASES.monthly.price}/महिना`, url: PURCHASES.monthly.url, annual: false },
        { name: "वार्षिक PRO", price: `₹${PURCHASES.yearly.price}/वर्ष`, url: PURCHASES.yearly.url, annual: true },
      ]).map(p => <article key={p.name} className={`rounded-lg border p-5 shadow-card ${p.annual ? "border-gold bg-pine text-pine-foreground" : "border-card-line bg-card"}`}>
        <h2 className={`text-lg font-bold ${p.annual ? "text-gold" : "text-primary"}`}>{p.name}</h2>
        <p className="mt-2 text-3xl font-extrabold">{p.price}</p>
        {p.annual ? <p className="mt-2 flex items-center gap-2 text-sm text-gold"><Check className="size-4" />मोफत ई-बुक</p> : null}
        <Button asChild variant={p.annual ? "gold" : "default"} className="mt-4 w-full"><a href={p.url} target="_blank" rel="noopener noreferrer"><ExternalLink />{p.annual ? "वार्षिक PRO घ्या" : "मासिक PRO घ्या"}</a></Button>
      </article>)}
      <article className="rounded-lg border border-card-line bg-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 text-lg font-bold text-primary"><BookOpen className="size-5" />ई-बुक</h2>
        <p className="mt-2 text-3xl font-extrabold">₹{PURCHASES.ebook.price}</p>
        <div className="mt-4 grid gap-2">
          <Button asChild variant="gold"><a href={PURCHASES.ebook.url} target="_blank" rel="noopener noreferrer"><ExternalLink />ई-बुक खरेदी करा (₹99)</a></Button>
          <Button asChild variant="outline"><a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer"><BookOpen />ई-बुक झलक</a></Button>
        </div>
      </article>
    </div>
    <Button asChild variant="outline" className="h-auto justify-start whitespace-normal py-3"><a href="https://gavran-poultry-pathshala.lovable.app" target="_blank" rel="noopener noreferrer"><GraduationCap />गावरान पोल्ट्री पाठशाळा<ExternalLink className="ml-auto" /></a></Button>
    <div className="border-t pt-4"><UserGuide /></div>
  </div>;
}