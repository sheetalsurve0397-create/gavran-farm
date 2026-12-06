import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Check, ExternalLink, GraduationCap } from "lucide-react";
import { PageTitle } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { UserGuide } from "@/components/site/user-guide";
import { PURCHASES } from "@/lib/plans";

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
  return <div className="grid gap-5">
    <PageTitle title="प्लॅन्स आणि ई-बुक" sub="GavRan Farm PRO" />
    <div className="border-b pb-4 text-sm text-muted-foreground">१५ दिवस मोफत चाचणी</div>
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