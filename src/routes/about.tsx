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
import { useLang, useT } from "@/lib/i18n";
import { FREE_PLAN, PURCHASES, YEARLY_SAVINGS } from "@/lib/plans";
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

type LocalizedText = {
  mr: string;
  en: string;
  hi: string;
};

const PRODUCT_HIGHLIGHTS: ReadonlyArray<{ title: LocalizedText; detail: LocalizedText }> = [
  {
    title: {
      mr: "शुद्ध गावरान पिल्ली",
      en: "Pure Desi Chicks",
      hi: "शुद्ध देसी चूज़े",
    },
    detail: {
      mr: "रोगप्रतिकारक, मुक्त संचार (free-range) व घरगुती संगोपनासाठी उत्तम एक दिवसाची व मोठी पिल्ली.",
      en: "Disease-resistant, day-old and grown chicks ideal for free-range and backyard poultry farming.",
      hi: "रोग-प्रतिरोधक, मुक्त-चरन (free-range) व घरेलू पालन के लिए उत्तम एक दिन के और बड़े चूज़े।",
    },
  },
  {
    title: {
      mr: "सोनाली व कावेरी",
      en: "Sonali & Kaveri",
      hi: "सोनाली और कावेरी",
    },
    detail: {
      mr: "अंडी व मांस दोन्हीसाठी चांगले उत्पादन देणाऱ्या व्यावसायिक सुधारित गावरान जाती.",
      en: "Improved commercial desi breeds known for strong dual-purpose egg and meat production.",
      hi: "अंडे और मांस दोनों के लिए अच्छा उत्पादन देने वाली उन्नत व्यावसायिक देसी नस्लें।",
    },
  },
  {
    title: {
      mr: "ताजी गावरान अंडी",
      en: "Fresh Desi Eggs",
      hi: "ताज़ा देसी अंडे",
    },
    detail: {
      mr: "दररोजची ताजी संकलने — घरगुती, घाऊक आणि उबवणीसाठी (Hatching) अंड्यांची चौकशी.",
      en: "Collected fresh daily — inquire for household, wholesale, and hatching egg orders.",
      hi: "रोज़ाना ताज़ा संग्रह — घरेलू, थोक और हैचिंग अंडों के लिए संपर्क करें।",
    },
  },
];

const APP_FEATURES: ReadonlyArray<LocalizedText> = [
  {
    mr: "इंटरनेटशिवाय ऑफलाइन चालणारे मराठी, हिंदी व इंग्रजी PWA ॲप",
    en: "Offline-ready PWA app in Marathi, Hindi, and English",
    hi: "बिना इंटरनेट ऑफ़लाइन चलने वाला मराठी, हिंदी और अंग्रेज़ी PWA ऐप",
  },
  {
    mr: "रोजची अंडी, फुटलेली अंडी, घरगुती वापर, खाद्य व मृत्यू संख्या ट्रॅकिंग",
    en: "Daily tracking of eggs, cracked eggs, home use, feed, and mortality",
    hi: "रोज़ाना अंडे, टूटे अंडे, घरेलू उपयोग, चारा और मृत्यु दर ट्रैकिंग",
  },
  {
    mr: "अमर्यादित बॅचेस, वय, आठवड्याचे वजन (ग्रॅम) आणि आपोआप लसीकरण आठवणी",
    en: "Unlimited batches, age tracking, weekly weights (g), and automatic vaccine reminders",
    hi: "असीमित बैच, उम्र, साप्ताहिक वज़न (ग्राम) और स्वतः टीकाकरण रिमाइंडर",
  },
  {
    mr: "हॅचरी व इनक्युबेटर नोंदी, 21 दिवसांचा उबवणी दर (%) ट्रॅकिंग",
    en: "Hatchery and incubator records with 21-day hatch rate (%) tracking",
    hi: "हैचरी और इनक्यूबेटर रिकॉर्ड, 21 दिन की हैचिंग दर (%) ट्रैकिंग",
  },
  {
    mr: "विक्री, ग्राहक उधारी खातेवही, पुरवठादार देणी आणि रोख/बँक हिशोब",
    en: "Sales, customer credit ledger, supplier dues, and cash/bank accounts",
    hi: "बिक्री, ग्राहक उधारी खाता, सप्लायर देय और नकद/बैंक हिसाब",
  },
  {
    mr: "मासिक नफा-तोटा, FCR अहवाल, PDF / CSV डाउनलोड आणि क्लाउड व JSON बॅकअप",
    en: "Monthly profit-loss, FCR reports, PDF/CSV downloads, and cloud & JSON backups",
    hi: "मासिक लाभ-हानि, FCR रिपोर्ट, PDF/CSV डाउनलोड और क्लाउड व JSON बैकअप",
  },
];

const EBOOK_CHAPTERS: ReadonlyArray<LocalizedText> = [
  {
    mr: "गावरान कुक्कुटपालनाची सुरुवात व योग्य शेड नियोजन",
    en: "Getting started with desi poultry farming and shed planning",
    hi: "देसी मुर्गीपालन की शुरुआत और सही शेड योजना",
  },
  {
    mr: "शुद्ध गावरान, सोनाली व कावेरी जातींची निवड",
    en: "Choosing between Pure Desi, Sonali, and Kaveri breeds",
    hi: "शुद्ध देसी, सोनाली और कावेरी नस्लों का चयन",
  },
  {
    mr: "पिल्लांची पहिली 21 दिवसांची काळजी व ब्रूडिंग व्यवस्थापन",
    en: "First 21 days chick care and brooding management",
    hi: "चूज़ों की पहले 21 दिनों की देखभाल और ब्रूडिंग प्रबंधन",
  },
  {
    mr: "खर्च कमी करणारे खाद्य नियोजन व नैसर्गिक आहार",
    en: "Cost-saving feed planning and natural nutrition",
    hi: "खर्च कम करने वाली चारा योजना और प्राकृतिक आहार",
  },
  {
    mr: "हर्बल काळजी, आजारांपासून बचाव व लसीकरण वेळापत्रक",
    en: "Herbal care, disease prevention, and vaccination schedule",
    hi: "हर्बल देखभाल, बीमारियों से बचाव और टीकाकरण समय-सारणी",
  },
  {
    mr: "अंडी व पक्षी विक्री, दर ठरवणे व नफा वाढवण्याचे उपाय",
    en: "Selling eggs and birds, pricing strategy, and boosting profit",
    hi: "अंडे और पक्षी बिक्री, दर निर्धारण और मुनाफ़ा बढ़ाने के उपाय",
  },
];

const FREE_PLAN_FEATURES: ReadonlyArray<LocalizedText> = [
  {
    mr: "रोजची नोंद (अंडी, खाद्य, मृत्यू)",
    en: "Daily entries (eggs, feed, mortality)",
    hi: "रोज़ की प्रविष्टि (अंडे, चारा, मृत्यु)",
  },
  {
    mr: "साधा डॅशबोर्ड व 7 दिवसांचा चार्ट",
    en: "Simple dashboard & 7-day chart",
    hi: "सरल डैशबोर्ड व 7 दिन का चार्ट",
  },
  {
    mr: "मागील नोंदी फक्त पाहता येतात (Read-Only)",
    en: "View past records (Read-Only)",
    hi: "पिछले रिकॉर्ड केवल देख सकते हैं (Read-Only)",
  },
];

const MONTHLY_PLAN_FEATURES: ReadonlyArray<LocalizedText> = [
  {
    mr: "सर्व फार्म ट्रॅकिंग मॉड्यूल्स अनलॉक",
    en: "All farm tracking modules unlocked",
    hi: "सभी फार्म ट्रैकिंग मॉड्यूल अनलॉक",
  },
  {
    mr: "अमर्यादित बॅचेस, वय व वजन ट्रॅकिंग",
    en: "Unlimited batches, age & weight tracking",
    hi: "असीमित बैच, उम्र और वज़न ट्रैकिंग",
  },
  {
    mr: "पूर्ण हिशोब (उधारी / खर्च / नफा-तोटा)",
    en: "Complete accounts (credit, expenses, profit & loss)",
    hi: "पूरा हिसाब (उधारी / खर्च / लाभ-हानि)",
  },
  {
    mr: "आरोग्य, लसीकरण आठवणी व हॅचरी",
    en: "Health, vaccine reminders & hatchery",
    hi: "स्वास्थ्य, टीकाकरण रिमाइंडर व हैचरी",
  },
  {
    mr: "CSV / JSON आणि क्लाउड डेटा बॅकअप",
    en: "CSV / JSON and cloud data backup",
    hi: "CSV / JSON और क्लाउड डेटा बैकअप",
  },
];

const YEARLY_PLAN_FEATURES: ReadonlyArray<LocalizedText> = [
  {
    mr: "सर्व PRO सुविधा 365 दिवसांसाठी अनलॉक",
    en: "All PRO features unlocked for 365 days",
    hi: "सभी PRO सुविधाएं 365 दिनों के लिए अनलॉक",
  },
  {
    mr: "अमर्यादित बॅचेस, वय व वजन ट्रॅकिंग",
    en: "Unlimited batches, age & weight tracking",
    hi: "असीमित बैच, उम्र और वज़न ट्रैकिंग",
  },
  {
    mr: "पूर्ण हिशोब, FCR व PDF रिपोर्ट्स",
    en: "Complete accounts, FCR & PDF reports",
    hi: "पूरा हिसाब, FCR व PDF रिपोर्ट",
  },
  {
    mr: "आरोग्य, लसीकरण आठवणी व हॅचरी",
    en: "Health, vaccine reminders & hatchery",
    hi: "स्वास्थ्य, टीकाकरण रिमाइंडर व हैचरी",
  },
  {
    mr: "CSV / JSON आणि क्लाउड डेटा बॅकअप",
    en: "CSV / JSON and cloud data backup",
    hi: "CSV / JSON और क्लाउड डेटा बैकअप",
  },
];

function AboutPage() {
  const lang = useLang();
  const t = useT();
  const pick = (item: LocalizedText) => t(item.mr, item.en, item.hi);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4" data-no-translate>
      <PageTitle
        title={t("आमच्याबद्दल", "About Us", "हमारे बारे में")}
        sub={t(
          "About GavRan Farm · मातीचा सुगंध, तंत्रज्ञानाची साथ",
          "About GavRan Farm · Tradition meets modern poultry tech",
          "About GavRan Farm · मिट्टी की खुशबू, तकनीक का साथ",
        )}
      />

      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        <h2 className="font-brand text-xl font-extrabold text-primary">
          GavRan <span className="text-gold">Farm</span>{" "}
          {t(
            "Team — सातारा जिल्ह्यातील विश्वासार्ह उपक्रम",
            "Team — A Trusted Initiative from Satara",
            "Team — सातारा ज़िले की विश्वसनीय पहल",
          )}
        </h2>
        <p>
          {t(
            "GavRan Farm ची सुरुवात शुद्ध गावरान कुक्कुटपालनाला आधुनिक, सोप्या आणि विश्वासार्ह तंत्रज्ञानाची जोड देण्यासाठी झाली. मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा येथून आम्ही शेतकरी बांधवांना निरोगी पिल्ली, ताजी गावरान अंडी आणि प्रत्यक्ष अनुभवावर आधारित मराठी मार्गदर्शन देतो.",
            "GavRan Farm was started to combine pure desi poultry farming with simple, reliable modern technology. From Wadikotawade, Tal. Patan, Dist. Satara (Maharashtra), we provide healthy chicks, fresh desi eggs, and practical experience-based guidance to poultry farmers.",
            "GavRan Farm की शुरुआत शुद्ध देसी मुर्गीपालन को आधुनिक, आसान और भरोसेमंद तकनीक से जोड़ने के लिए हुई। मु. पो. वाडीकोतावडे, ता. पाटण, ज़िला सातारा (महाराष्ट्र) से हम किसान भाइयों को स्वस्थ चूज़े, ताज़ा देसी अंडे और व्यावहारिक अनुभव पर आधारित मार्गदर्शन देते हैं।",
          )}
        </p>
        {lang === "en" ? (
          <p>
            Many poultry farm owners find it difficult to track daily egg production, feed usage, vaccination schedules, customer credit, and profit-loss accounts in notebooks. To solve this need, we created the offline-ready <strong>GavRan Farm Smart Tracker</strong> app and the <strong>Marathi Poultry Farming E-Book (₹{PURCHASES.ebook.price})</strong>.
          </p>
        ) : lang === "hi" ? (
          <p>
            कई पोल्ट्री फार्म मालिकों को रोज़ाना अंडा उत्पादन, चारा उपयोग, टीकाकरण, ग्राहक उधारी और लाभ-हानि का हिसाब कॉपी में रखने में परेशानी होती है। इसी ज़रूरत को समझकर हमने ऑफ़लाइन चलने वाला <strong>GavRan Farm Smart Tracker</strong> ऐप और <strong>मराठी कुक्कुटपालन ई-बुक (₹{PURCHASES.ebook.price})</strong> तैयार किया है।
          </p>
        ) : (
          <p>
            अनेक पोल्ट्री फार्म मालकांना रोजच्या अंडी उत्पादन, खाद्य वापर, लसीकरण, ग्राहक उधारी आणि नफा-तोट्याचा हिशोब वहीत ठेवताना अडचणी येतात. हीच गरज ओळखून आम्ही <strong>GavRan Farm Smart Tracker</strong> हे ऑफलाइन चालणारे मराठी ॲप आणि <strong>मराठी कुक्कुटपालन ई-बुक (₹{PURCHASES.ebook.price})</strong> तयार केले आहे.
          </p>
        )}
      </Panel>

      {/* 1. Chicks & Products */}
      <Panel className="grid gap-4">
        <SectionHeader
          title={t("पिल्ली व उत्पादने", "Chicks & Products", "चूज़े और उत्पाद")}
          sub={t(
            "निरोगी गावरान पिल्ली, ताजी अंडी आणि प्राथमिक संगोपन मार्गदर्शन",
            "Healthy desi chicks, fresh eggs, and basic brooding guidance",
            "स्वस्थ देसी चूज़े, ताज़ा अंडे और प्राथमिक देखभाल मार्गदर्शन",
          )}
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Feather className="size-4" />
            </span>
          }
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {PRODUCT_HIGHLIGHTS.map((item) => (
            <div key={item.title.mr} className="rounded-2xl border bg-background p-3">
              <div className="font-display text-sm font-bold text-primary">{pick(item.title)}</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pick(item.detail)}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/products">
              {t("सर्व उत्पादने पहा", "View all products", "सभी उत्पाद देखें")}
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              <MessageCircle className="size-3.5" />
              {t("WhatsApp वर ऑर्डर / चौकशी", "Order / Inquire on WhatsApp", "WhatsApp पर ऑर्डर / पूछताछ")}
            </a>
          </Button>
        </div>
      </Panel>

      {/* 2. Smart Tracker App */}
      <Panel className="grid gap-4">
        <SectionHeader
          title={t("स्मार्ट ट्रॅकर ॲप", "Smart Tracker App", "स्मार्ट ट्रैकर ऐप")}
          sub={t(
            "पोल्ट्री फार्मच्या दैनंदिन नोंदी, हिशोब व लसीकरणासाठी सोपे मराठी ॲप",
            "Simple app for daily farm logs, accounts, and vaccination reminders",
            "पोल्ट्री फार्म के दैनिक रिकॉर्ड, हिसाब और टीकाकरण के लिए आसान ऐप",
          )}
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <Smartphone className="size-4" />
            </span>
          }
        />
        <ul className="grid gap-2 text-sm text-foreground sm:grid-cols-2">
          {APP_FEATURES.map((feat) => (
            <li key={feat.mr} className="flex items-start gap-2 rounded-xl border bg-background p-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="text-xs leading-relaxed">{pick(feat)}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/app">
              {t("ॲपची सविस्तर माहिती", "Explore app details", "ऐप की पूरी जानकारी")}
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/demo">
              <Sparkles className="size-3.5" />
              {t("मोफत सराव डेमो", "Free Practice Demo", "मुफ़्त प्रैक्टिस डेमो")}
            </Link>
          </Button>
        </div>
      </Panel>

      {/* 3. PRO Plans */}
      <Panel className="grid gap-4">
        <SectionHeader
          title={t("PRO प्लॅन्स", "PRO Plans", "PRO प्लान्स")}
          sub={t(
            "मोफत सुरुवात करा किंवा एका 10 अंकी मोबाईल नंबरवर सर्व PRO सुविधा अनलॉक करा",
            "Start free or unlock all PRO features on one 10-digit mobile number",
            "मुफ़्त शुरुआत करें या एक 10 अंकों के मोबाइल नंबर पर सभी PRO सुविधाएं अनलॉक करें",
          )}
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Crown className="size-4" />
            </span>
          }
        />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="grid content-start gap-2 rounded-2xl border bg-background p-3.5">
            <div className="font-display text-sm font-bold text-primary">
              {t("Free बेसिक प्लॅन", "Free Basic Plan", "Free बेसिक प्लान")}
            </div>
            <div className="font-display text-2xl font-extrabold text-foreground tabular-nums">
              ₹{FREE_PLAN.price}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("कायम चालू / Free Forever", "Free Forever", "हमेशा मुफ़्त / Free Forever")}
            </p>
            <ul className="grid gap-1 text-xs text-foreground">
              {FREE_PLAN_FEATURES.map((f) => (
                <li key={f.mr} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{pick(f)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid content-start gap-2 rounded-2xl border bg-background p-3.5">
            <div className="font-display text-sm font-bold text-primary">
              {t("मासिक PRO", "Monthly PRO", "मासिक PRO")}
            </div>
            <div className="font-display text-2xl font-extrabold text-foreground tabular-nums">
              {t(
                `₹${PURCHASES.monthly.price}/महिना`,
                `₹${PURCHASES.monthly.price}/month`,
                `₹${PURCHASES.monthly.price}/महीना`,
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {t(
                "30 दिवस वैधता · एका मोबाईलसाठी",
                "30 days validity · Single device",
                "30 दिन वैधता · एक मोबाइल के लिए",
              )}
            </p>
            <ul className="grid gap-1 text-xs text-foreground">
              {MONTHLY_PLAN_FEATURES.map((f) => (
                <li key={f.mr} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{pick(f)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid content-start gap-2 rounded-2xl border border-pine bg-pine p-3.5 text-pine-foreground">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-gold">
                {t("वार्षिक PRO", "Annual PRO", "वार्षिक PRO")}
              </span>
              <span className="text-[11px] font-bold text-gold tabular-nums">
                {t(
                  `Save ₹${YEARLY_SAVINGS}`,
                  `Save ₹${YEARLY_SAVINGS}`,
                  `₹${YEARLY_SAVINGS} बचाएं`,
                )}
              </span>
            </div>
            <div className="font-display text-2xl font-extrabold text-pine-foreground tabular-nums">
              {t(
                `₹${PURCHASES.yearly.price}/वर्ष`,
                `₹${PURCHASES.yearly.price}/year`,
                `₹${PURCHASES.yearly.price}/वर्ष`,
              )}
            </div>
            <p className="text-xs text-pine-foreground/85">
              {t(
                "365 दिवस वैधता · एका मोबाईलसाठी",
                "365 days validity · Single device",
                "365 दिन वैधता · एक मोबाइल के लिए",
              )}
            </p>
            <p className="rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold text-gold">
              {t(
                "मोफत पोल्ट्री गाईड ई-बुक (Free E-Book)",
                "Free Poultry Guide E-Book Included",
                "मुफ़्त पोल्ट्री गाइड ई-बुक शामिल",
              )}
            </p>
            <ul className="grid gap-1 text-xs text-pine-foreground/95">
              {YEARLY_PLAN_FEATURES.map((f) => (
                <li key={f.mr} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-gold" />
                  <span>{pick(f)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/plans">
              {t("प्लॅन्स आणि अनलॉक पहा", "View plans & unlock", "प्लान्स और अनलॉक देखें")}
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <span className="text-xs text-muted-foreground">
            {t(
              "पेमेंट झाल्यावर 10 अंकी मोबाईल नंबरने लगेच अनलॉक व क्लाउड बॅकअप सुरू होतो.",
              "Instant unlock and cloud backup activate right after payment with your 10-digit mobile number.",
              "भुगतान के बाद आपके 10 अंकों के मोबाइल नंबर से तुरंत अनलॉक और क्लाउड बैकअप शुरू होता है।",
            )}
          </span>
        </div>
      </Panel>

      {/* 4. E-Book (₹99) */}
      <Panel className="grid gap-4">
        <SectionHeader
          title={t(
            `ई-बुक (₹${PURCHASES.ebook.price})`,
            `E-Book (₹${PURCHASES.ebook.price})`,
            `ई-बुक (₹${PURCHASES.ebook.price})`,
          )}
          sub={t(
            `मराठी गावरान कुक्कुटपालन संपूर्ण मार्गदर्शक · वार्षिक PRO (₹${PURCHASES.yearly.price}) सोबत मोफत`,
            `Complete Marathi Desi Poultry Guide · Free with Annual PRO (₹${PURCHASES.yearly.price})`,
            `संपूर्ण मराठी देसी मुर्गीपालन गाइड · वार्षिक PRO (₹${PURCHASES.yearly.price}) के साथ मुफ़्त`,
          )}
          right={
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <BookOpen className="size-4" />
            </span>
          }
        />
        <p className="text-sm leading-relaxed text-foreground">
          {t(
            "नवीन आणि अनुभवी शेतकरी बांधवांसाठी सोप्या मराठीत लिहिलेले व्यावहारिक डिजिटल पुस्तक. एकदा घेतल्यावर मोबाईलवर कधीही वाचता येते.",
            "A practical digital book written in simple Marathi for new and experienced farmers. Read anytime on your mobile once purchased.",
            "नए और अनुभवी किसानों के लिए आसान मराठी में लिखी गई व्यावहारिक डिजिटल किताब। एक बार लेने पर मोबाइल पर कभी भी पढ़ें।",
          )}
        </p>
        <ul className="grid gap-2 text-xs text-foreground sm:grid-cols-2">
          {EBOOK_CHAPTERS.map((chapter) => (
            <li key={chapter.mr} className="flex items-start gap-2 rounded-xl border bg-background p-2.5">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span>{pick(chapter)}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link to="/ebook">
              {t("ई-बुक सविस्तर पहा", "View e-book details", "ई-बुक विवरण देखें")}
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noreferrer">
              {t("ई-बुक झलक", "E-book preview", "ई-बुक झलक")}
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        </div>
      </Panel>

      <Panel>
        <SectionHeader
          title={t("संपर्क आणि पत्ता", "Contact & Address", "संपर्क और पता")}
          sub={t("Contact GavRan Farm Team", "Contact GavRan Farm Team", "GavRan Farm टीम से संपर्क करें")}
        />
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-2xl border bg-background p-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">{t("फार्म पत्ता", "Farm Address", "फार्म का पता")}</p>
              <p className="text-xs text-muted-foreground">
                {t(
                  "मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा, महाराष्ट्र",
                  "At Post Wadikotawade, Tal. Patan, Dist. Satara, Maharashtra",
                  "मु. पो. वाडीकोतावडे, ता. पाटण, ज़िला सातारा, महाराष्ट्र",
                )}
              </p>
            </div>
          </div>
          <a
            href="mailto:support@gavranfarm.in"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">{t("ईमेल मदत", "Email Help", "ईमेल मदद")}</p>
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
              <p className="font-bold text-foreground">{t("WhatsApp / फोन", "WhatsApp / Phone", "WhatsApp / फ़ोन")}</p>
              <p className="text-xs font-semibold text-primary">+91 9185266472</p>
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
              <p className="font-bold text-foreground">{t("अधिकृत वेबसाइट", "Official Website", "आधिकारिक वेबसाइट")}</p>
              <p className="text-xs font-semibold text-primary">https://gavranfarm.in</p>
            </div>
          </a>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <Button asChild size="sm">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              <MessageCircle className="size-4" />
              {t("WhatsApp वर संपर्क साधा", "Contact on WhatsApp", "WhatsApp पर संपर्क करें")}
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/privacy">
              <ShieldCheck className="size-3.5" />
              {t("गोपनीयता धोरण", "Privacy Policy", "गोपनीयता नीति")}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/terms">{t("अटी व शर्ती", "Terms & Conditions", "नियम और शर्तें")}</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/refund">{t("परतावा धोरण", "Refund Policy", "रिफंड नीति")}</Link>
          </Button>
        </div>
      </Panel>
      </div>

      <ReviewsSection />
    </div>
  );
}
