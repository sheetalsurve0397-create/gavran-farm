import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Cloud,
  Crown,
  Egg,
  FileSpreadsheet,
  HandCoins,
  Layers,
  Smartphone,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { PlanComparisonTable } from "@/components/farm/upgrade-prompt";
import { UserGuide } from "@/components/site/user-guide";
import { Button } from "@/components/ui/button";
import { FREE_PLAN, PURCHASES } from "@/lib/plans";
import { buildPageHead } from "@/lib/seo";

const TITLE = "स्मार्ट ट्रॅकर ॲप | GavRan Farm Smart Poultry Tracker App";
const DESCRIPTION =
  "मराठी पोल्ट्री फार्म हिशोब ॲप — अंडी, खाद्य, बॅच, लसीकरण, ग्राहक उधारी, पुरवठादार देणी व नफा-तोटा ऑफलाइन ठेवा. Free Basic ₹0 & PRO ₹99/month. Install PWA on any mobile.";

export const Route = createFileRoute("/app")({
  head: () =>
    buildPageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/app",
      keywords:
        "स्मार्ट ट्रॅकर ॲप, पोल्ट्री फार्म ॲप मराठी, कोंबडी पालन हिशोब ॲप, egg tracker app, poultry farm management app India",
    }),
  component: SmartTrackerAppPage,
});

const FEATURES = [
  {
    icon: Egg,
    title: "रोजची अंडी, खाद्य व मृत पक्षी नोंद",
    desc: "एका मिनिटात दैनंदिन उत्पादन, खाद्य वापर व विक्रीची सोपी नोंद करा.",
  },
  {
    icon: BarChart3,
    title: "नफा-तोटा व 7 दिवसांचा चार्ट",
    desc: "आजची विक्री, खर्च, येणे-देणे आणि उत्पादन ट्रेंड लगेच पहा.",
  },
  {
    icon: Layers,
    title: "बॅच, वजन व लसीकरण वेळापत्रक (PRO)",
    desc: "अनेक पोल्ट्री बॅचेस, सरासरी वजन, मृत्यूदर आणि वेळेवर लसीकरण आठवणी.",
  },
  {
    icon: HandCoins,
    title: "ग्राहक उधारी व पुरवठादार देणी (PRO)",
    desc: "खातेवही, जमा रक्कम आणि WhatsApp वर बिल पाठवण्याची सुविधा.",
  },
  {
    icon: FileSpreadsheet,
    title: "मासिक PDF व CSV अहवाल (PRO)",
    desc: "महिन्याचा FCR अहवाल व संपूर्ण हिशोब PDF किंवा Excel मध्ये डाउनलोड करा.",
  },
  {
    icon: WifiOff,
    title: "ऑफलाइन काम व क्लाउड बॅकअप",
    desc: "इंटरनेट नसतानाही नोंदी होतात; PRO मध्ये मोबाईलवर स्वयंचलित बॅकअप राहतो.",
  },
] as const;

function SmartTrackerAppPage() {
  return (
    <div className="grid gap-4">
      <PageTitle
        title="स्मार्ट ट्रॅकर ॲप"
        sub="GavRan Farm Smart Tracker · पोल्ट्री फार्मचा संपूर्ण हिशोब तुमच्या मोबाईलवर"
      />

      <Panel className="border-pine bg-pine text-pine-foreground">
        <div className="grid gap-3 md:flex md:items-center md:justify-between">
          <div className="grid gap-1.5">
            <p className="font-brand text-xl font-extrabold sm:text-2xl">
              {FREE_PLAN.name} (₹{FREE_PLAN.price}) ने आत्ताच सुरू करा
            </p>
            <p className="text-sm text-pine-foreground/85">
              मराठी, English आणि हिंदी भाषेत उपलब्ध. ऑफलाइन चालणारे, सोपे व सुरक्षित पोल्ट्री फार्म ॲप.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="gold">
              <Link to="/">
                ॲप उघडा
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/30 bg-white/10 text-pine-foreground hover:bg-white/20 hover:text-pine-foreground"
            >
              <Link to="/demo">
                <Sparkles className="size-4" />
                मोफत सराव डेमो
              </Link>
            </Button>
          </div>
        </div>
      </Panel>

      <section aria-labelledby="app-features-heading" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <h2 id="app-features-heading" className="sr-only">
          स्मार्ट ट्रॅकर ॲपची वैशिष्ट्ये
        </h2>
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <Panel key={title} className="grid gap-2">
            <span className="grid size-10 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <Icon className="size-5" />
            </span>
            <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
          </Panel>
        ))}
      </section>

      <Panel>
        <SectionHeader
          title="मुख्य सोयी"
          sub="Designed for Indian poultry farmers · Simple, fast & reliable"
        />
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-xl border bg-background p-3">
            <Smartphone className="size-4 shrink-0 text-primary" />
            <span>कोणत्याही Android / iPhone वर होम स्क्रीनवर इन्स्टॉल (PWA)</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border bg-background p-3">
            <Bell className="size-4 shrink-0 text-primary" />
            <span>आजची कामे आणि लसीकरण आठवणींचा त्वरित आढावा</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border bg-background p-3">
            <Cloud className="size-4 shrink-0 text-primary" />
            <span>फोन बदलल्यास मोबाईल नंबरने डेटा परत मिळवा (PRO)</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border bg-background p-3">
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
            <span>कोणत्याही नोंदी कधीही संपादित (Edit) किंवा काढता येतात</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button asChild>
            <Link to="/plans">
              <Crown className="size-4" />
              PRO प्लॅन्स (₹{PURCHASES.monthly.price}/महिना · ₹{PURCHASES.yearly.price}/वर्ष)
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/entry">थेट नोंद भरा</Link>
          </Button>
          <UserGuide className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-primary hover:bg-muted" />
        </div>
      </Panel>

      <PlanComparisonTable />
    </div>
  );
}
