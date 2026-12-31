import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  ExternalLink,
  Feather,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { ReviewsSection } from "@/components/site/reviews-section";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import {
  FREE_PLAN,
  MONTHLY_PLAN_META,
  PURCHASES,
  YEARLY_PLAN_META,
  YEARLY_SAVINGS,
} from "@/lib/plans";
import { buildPageHead } from "@/lib/seo";

const TITLE = "आमच्याबद्दल | About GavRan Farm · Patan, Satara";
const DESCRIPTION =
  "GavRan Farm Team — मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा. पिल्ली व उत्पादने, स्मार्ट ट्रॅकर ॲप, PRO प्लॅन्स आणि मराठी कुक्कुटपालन ई-बुक (₹99) याची सविस्तर माहिती.";

export const Route = createFileRoute("/about")({
  head: () =>
    buildPageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/about",
      keywords:
        "GavRan Farm आमच्याबद्दल, About GavRan Farm, वाडीकोतावडे पाटण सातारा, पिल्ली व उत्पादने, स्मार्ट ट्रॅकर ॲप, PRO प्लॅन्स, मराठी ई-बुक",
    }),
  component: AboutPage,
});

const WHATSAPP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%AC%E0%A4%A6%E0%A5%8D%E0%A4%A6%E0%A4%B2%20%E0%A4%AE%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%80%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87";

const PRODUCT_HIGHLIGHTS = [
  {
    title: "शुद्ध गावरान पिल्ली",
    detail: "रोगप्रतिकारक, मुक्त संचार (free-range) व घरगुती संगोपनासाठी उत्तम एक दिवसाची व मोठी पिल्ली.",
  },
  {
    title: "सोनाली व कावेरी",
    detail: "अंडी व मांस दोन्हीसाठी चांगले उत्पादन देणाऱ्या व्यावसायिक सुधारित गावरान जाती.",
  },
  {
    title: "ताजी गावरान अंडी",
    detail: "दररोजची ताजी संकलने — घरगुती, घाऊक आणि उबवणीसाठी (Hatching) अंड्यांची चौकशी.",
  },
] as const;

const APP_FEATURES = [
  "इंटरनेटशिवाय ऑफलाइन चालणारे मराठी, हिंदी व इंग्रजी PWA ॲप",
  "रोजची अंडी, फुटलेली अंडी, घरगुती वापर, खाद्य व मृत्यू संख्या ट्रॅकिंग",
  "अमर्यादित बॅचेस, वय, आठवड्याचे वजन (ग्रॅम) आणि आपोआप लसीकरण आठवणी",
  "हॅचरी व इनक्युबेटर नोंदी, 21 दिवसांचा उबवणी दर (%) ट्रॅकिंग",
  "विक्री, ग्राहक उधारी खातेवही, पुरवठादार देणी आणि रोख/बँक हिशोब",
  "मासिक नफा-तोटा, FCR अहवाल, PDF / CSV डाउनलोड आणि क्लाउड व JSON बॅकअप",
] as const;

const EBOOK_CHAPTERS = [
  "गावरान कुक्कुटपालनाची सुरुवात व योग्य शेड नियोजन",
  "शुद्ध गावरान, सोनाली व कावेरी जातींची निवड",
  "पिल्लांची पहिली 21 दिवसांची काळजी व ब्रूडिंग व्यवस्थापन",
  "खर्च कमी करणारे खाद्य नियोजन व नैसर्गिक आहार",
  "हर्बल काळजी, आजारांपासून बचाव व लसीकरण वेळापत्रक",
  "अंडी व पक्षी विक्री, दर ठरवणे व नफा वाढवण्याचे उपाय",
] as const;

function AboutPage() {
  const lang = useLang();

  return (
    <div className="grid gap-4">
      <PageTitle
        title="आमच्याबद्दल"
        sub="About GavRan Farm · मातीचा सुगंध, तंत्रज्ञानाची साथ"
      />

      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        <h2 className="font-brand text-xl font-extrabold text-primary">
          GavRan <span className="text-gold">Farm</span> Team — सातारा जिल्ह्यातील विश्वासार्ह उपक्रम
        </h2>
        <p>
          GavRan Farm ची सुरुवात शुद्ध गावरान कुक्कुटपालनाला आधुनिक, सोप्या आणि विश्वासार्ह तंत्रज्ञानाची जोड देण्यासाठी झाली. मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा येथून आम्ही शेतकरी बांधवांना निरोगी पिल्ली, ताजी गावरान अंडी आणि प्रत्यक्ष अनुभवावर आधारित मराठी मार्गदर्शन देतो.
        </p>
        {lang === "en" ? (
          <p data-no-translate>
            Many poultry farm owners find it difficult to track daily egg production, feed usage, vaccination schedules, customer credit, and profit-loss accounts in notebooks. To solve this need, we created the offline-ready <strong>GavRan Farm Smart Tracker</strong> app and the <strong>Marathi Poultry Farming E-Book (₹{PURCHASES.ebook.price})</strong>.
          </p>
        ) : lang === "hi" ? (
          <p data-no-translate>
            कई पोल्ट्री फार्म मालिकों को रोज़ाना अंडा उत्पादन, चारा उपयोग, टीकाकरण, ग्राहक उधारी और लाभ-हानि का हिसाब कॉपी में रखने में परेशानी होती है। इसी ज़रूरत को समझकर हमने ऑफ़लाइन चलने वाला <strong>GavRan Farm Smart Tracker</strong> ऐप और <strong>मराठी कुक्कुटपालन ई-बुक (₹{PURCHASES.ebook.price})</strong> तैयार किया है।
          </p>
        ) : (
          <p data-no-translate>
            अनेक पोल्ट्री फार्म मालकांना रोजच्या अंडी उत्पादन, खाद्य वापर, लसीकरण, ग्राहक उधारी आणि नफा-तोट्याचा हिशोब वहीत ठेवताना अडचणी येतात. हीच गरज ओळखून आम्ही <strong>GavRan Farm Smart Tracker</strong> हे ऑफलाइन चालणारे मराठी ॲप आणि <strong>मराठी कुक्कुटपालन ई-बुक (₹{PURCHASES.ebook.price})</strong> तयार केले आहे.
          </p>
        )}
      </Panel>

      {/* 1. पिल्ली व उत्पादने */}
      <Panel className="grid gap-4">
        <SectionHeader
          title="पिल्ली व उत्पादने"
          sub="निरोगी गावरान पिल्ली, ताजी अंडी आणि प्राथमिक संगोपन मार्गदर्शन"
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Feather className="size-4" />
            </span>
          }
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {PRODUCT_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="rounded-2xl border bg-background p-3">
              <div className="font-display text-sm font-bold text-primary">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/products">
              सर्व उत्पादने पहा
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              <MessageCircle className="size-3.5" />
              WhatsApp वर ऑर्डर / चौकशी
            </a>
          </Button>
        </div>
      </Panel>

      {/* 2. स्मार्ट ट्रॅकर ॲप */}
      <Panel className="grid gap-4">
        <SectionHeader
          title="स्मार्ट ट्रॅकर ॲप"
          sub="पोल्ट्री फार्मच्या दैनंदिन नोंदी, हिशोब व लसीकरणासाठी सोपे मराठी ॲप"
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <Smartphone className="size-4" />
            </span>
          }
        />
        <ul className="grid gap-2 text-sm text-foreground sm:grid-cols-2">
          {APP_FEATURES.map((feat) => (
            <li key={feat} className="flex items-start gap-2 rounded-xl border bg-background p-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="text-xs leading-relaxed">{feat}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/app">
              ॲपची सविस्तर माहिती
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/demo">
              <Sparkles className="size-3.5" />
              मोफत सराव डेमो
            </Link>
          </Button>
        </div>
      </Panel>

      {/* 3. PRO प्लॅन्स */}
      <Panel className="grid gap-4">
        <SectionHeader
          title="PRO प्लॅन्स"
          sub="मोफत सुरुवात करा किंवा एका 10 अंकी मोबाईल नंबरवर सर्व PRO सुविधा अनलॉक करा"
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Crown className="size-4" />
            </span>
          }
        />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="grid content-start gap-2 rounded-2xl border bg-background p-3.5">
            <div className="font-display text-sm font-bold text-primary">{FREE_PLAN.name}</div>
            <div className="font-display text-2xl font-extrabold text-foreground tabular-nums">
              ₹{FREE_PLAN.price}
            </div>
            <p className="text-xs text-muted-foreground">{FREE_PLAN.subtitle}</p>
            <ul className="grid gap-1 text-xs text-foreground">
              {FREE_PLAN.features.map((f) => (
                <li key={f} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid content-start gap-2 rounded-2xl border bg-background p-3.5">
            <div className="font-display text-sm font-bold text-primary">
              {MONTHLY_PLAN_META.name}
            </div>
            <div className="font-display text-2xl font-extrabold text-foreground tabular-nums">
              {MONTHLY_PLAN_META.periodLabel}
            </div>
            <p className="text-xs text-muted-foreground">{MONTHLY_PLAN_META.subtitle}</p>
            <ul className="grid gap-1 text-xs text-foreground">
              {MONTHLY_PLAN_META.features.map((f) => (
                <li key={f} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid content-start gap-2 rounded-2xl border border-pine bg-pine p-3.5 text-pine-foreground">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-gold">
                {YEARLY_PLAN_META.name}
              </span>
              <span className="text-[11px] font-bold text-gold tabular-nums">
                Save ₹{YEARLY_SAVINGS}
              </span>
            </div>
            <div className="font-display text-2xl font-extrabold text-pine-foreground tabular-nums">
              {YEARLY_PLAN_META.periodLabel}
            </div>
            <p className="text-xs text-pine-foreground/85">{YEARLY_PLAN_META.subtitle}</p>
            <p className="rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold text-gold">
              {YEARLY_PLAN_META.bonus}
            </p>
            <ul className="grid gap-1 text-xs text-pine-foreground/95">
              {YEARLY_PLAN_META.features.map((f) => (
                <li key={f} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-gold" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/plans">
              प्लॅन्स आणि अनलॉक पहा
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <span className="text-xs text-muted-foreground">
            पेमेंट झाल्यावर 10 अंकी मोबाईल नंबरने लगेच अनलॉक व क्लाउड बॅकअप सुरू होतो.
          </span>
        </div>
      </Panel>

      {/* 4. ई-बुक (₹99) */}
      <Panel className="grid gap-4">
        <SectionHeader
          title={`ई-बुक (₹${PURCHASES.ebook.price})`}
          sub={`मराठी गावरान कुक्कुटपालन संपूर्ण मार्गदर्शक · वार्षिक PRO (₹${PURCHASES.yearly.price}) सोबत मोफत`}
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <BookOpen className="size-4" />
            </span>
          }
        />
        <p className="text-sm leading-relaxed text-foreground">
          नवीन आणि अनुभवी शेतकरी बांधवांसाठी सोप्या मराठीत लिहिलेले व्यावहारिक डिजिटल पुस्तक. एकदा घेतल्यावर मोबाईलवर कधीही वाचता येते.
        </p>
        <ul className="grid gap-2 text-xs text-foreground sm:grid-cols-2">
          {EBOOK_CHAPTERS.map((chapter) => (
            <li key={chapter} className="flex items-start gap-2 rounded-xl border bg-background p-2.5">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span>{chapter}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/ebook">
              ई-बुक सविस्तर पहा
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noreferrer">
              ई-बुक झलक
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        </div>
      </Panel>

      <Panel>
        <SectionHeader title="संपर्क आणि पत्ता" sub="Contact GavRan Farm Team" />
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-2xl border bg-background p-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">फार्म पत्ता</p>
              <p className="text-xs text-muted-foreground">
                मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा, महाराष्ट्र
              </p>
            </div>
          </div>
          <a
            href="mailto:support@gavranfarm.in"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">ईमेल मदत</p>
              <p className="text-xs font-semibold text-primary">support@gavranfarm.in</p>
            </div>
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">WhatsApp / फोन</p>
              <p data-no-translate className="text-xs font-semibold text-primary">
                +91 9185266472
              </p>
            </div>
          </a>
          <a
            href="https://gavranfarm.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <Globe className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">अधिकृत वेबसाइट</p>
              <p data-no-translate className="text-xs font-semibold text-primary">
                https://gavranfarm.in
              </p>
            </div>
          </a>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <Button asChild size="sm">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              <MessageCircle className="size-4" />
              WhatsApp वर संपर्क साधा
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/privacy">
              <ShieldCheck className="size-3.5" />
              गोपनीयता धोरण
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/terms">अटी व शर्ती</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/refund">परतावा धोरण</Link>
          </Button>
        </div>
      </Panel>

      <ReviewsSection />
    </div>
  );
}
