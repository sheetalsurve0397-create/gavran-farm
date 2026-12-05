import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Check, ExternalLink, GraduationCap } from "lucide-react";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { UserGuide } from "@/components/site/user-guide";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "प्लॅन्स आणि ई-बुक | GavRanFarm" },
      { name: "description", content: "१५ दिवस मोफत चाचणी, ₹99 मासिक आणि ₹799 वार्षिक प्लॅन (₹75 ई-बुक मोफत)." },
      { property: "og:title", content: "प्लॅन्स आणि ई-बुक | GavRanFarm" },
      { property: "og:description", content: "१५ दिवस मोफत चाचणी, ₹99 मासिक आणि ₹799 वार्षिक प्लॅन (₹75 ई-बुक मोफत)." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plans,
});

const PLANS = [
  { name: "१५ दिवस मोफत चाचणी", price: "₹0", note: "सर्व सुविधा मोफत वापरून पहा" },
  { name: "मासिक प्लॅन", price: "₹99/महिना", note: "दर महिन्याला भरा, कधीही बंद करा" },
  { name: "वार्षिक प्लॅन", price: "₹799/वर्ष", note: "+ ₹75 ई-बुक मोफत", best: true },
];

function Plans() {
  return (
    <div className="grid gap-4">
      <PageTitle title="प्लॅन्स आणि ई-बुक" sub="GavRan Farm ॲपचे प्लॅन्स" />
      {PLANS.map((p) => (
        <Panel key={p.name} className={p.best ? "border-gold bg-pine text-pine-foreground" : ""}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <div className="font-display text-lg font-bold">{p.name}</div>
              <div className={`flex items-center gap-1 text-sm ${p.best ? "text-gold" : "text-muted-foreground"}`}><Check className="size-4 shrink-0" />{p.note}</div>
            </div>
            <div className={`font-display text-xl font-extrabold ${p.best ? "text-gold" : "text-primary"}`}>{p.price}</div>
          </div>
        </Panel>
      ))}
      <a href="https://rzp.io/rzp/gavranfarm-ebook" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-3xl border border-card-line bg-card p-4 shadow-card">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><BookOpen className="size-5" /></span>
        <span className="min-w-0 flex-1 font-bold">ई-बुक खरेदी करा (₹७५)</span>
        <ExternalLink className="size-4 text-muted-foreground" />
      </a>
      <a href="https://gavran-poultry-pathshala.lovable.app" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-3xl border border-gold bg-card p-4 shadow-card">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold text-gold-foreground"><GraduationCap className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">गावरान पोल्ट्री पाठशाळा</span>
          <span className="block text-xs text-muted-foreground">कुक्कुटपालन शिका · gavran-poultry-pathshala.lovable.app</span>
        </span>
        <ExternalLink className="size-4 text-muted-foreground" />
      </a>
      <Panel><UserGuide /></Panel>
    </div>
  );
}
