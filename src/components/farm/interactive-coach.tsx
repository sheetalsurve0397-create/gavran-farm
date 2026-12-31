import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  Check,
  Egg,
  Layers,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Wheat,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserGuide } from "@/components/site/user-guide";
import { fmtNum } from "@/lib/farm/format";
import { useLang, useTranslationReady, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SAMPLE_BREEDS = [
  { value: "गावरान", mr: "गावरान", hi: "गावरान (देसी)", en: "Gavran (Desi)" },
  { value: "सोनाली", mr: "सोनाली", hi: "सोनाली", en: "Sonali" },
  { value: "सातपुडा", mr: "सातपुडा", hi: "सातपुडा", en: "Satpuda" },
  { value: "कावेरी", mr: "कावेरी", hi: "कावेरी", en: "Kaveri" },
  { value: "कडकनाथ", mr: "कडकनाथ", hi: "कड़कनाथ", en: "Kadaknath" },
] as const;

const FEED_OPTIONS = [
  { value: "लेयर मॅश", mr: "लेयर मॅश", hi: "लेयर मैश", en: "Layer Mash" },
  { value: "स्टार्टर", mr: "स्टार्टर", hi: "स्टार्टर", en: "Starter" },
  { value: "ग्रोअर", mr: "ग्रोअर", hi: "ग्रोअर", en: "Grower" },
  { value: "घरगुती मिश्रण", mr: "घरगुती मिश्रण", hi: "घरेलू मिश्रण", en: "Homemade Mix" },
] as const;

type CoachTarget = "farm-type" | "batch" | "eggs" | "feed" | "sale" | "dashboard";
type PracticeKind = "batch" | "eggs" | "feed" | "sale";
type SampleFarmTypeId = "eggs" | "meat" | "hatchery" | "mixed";

type CoachStep = {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  code: string;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  readyChecklist: Record<Lang, string[]>;
  target: CoachTarget;
  practiceKind?: PracticeKind;
};

const COACH_STEPS: CoachStep[] = [
  {
    id: 1,
    code: "01",
    title: {
      mr: "फार्मचा प्रकार निवडा",
      hi: "फार्म का प्रकार चुनें",
      en: "Choose Farm Type",
    },
    summary: {
      mr: "तुमचा फार्म कसा आहे — अंडी, मांस, हॅचरी की मिश्र — ते निवडा. डॅशबोर्डवरील मुख्य आकडे त्याच पद्धतीने सजतात.",
      hi: "आपका फार्म कैसा है — अंडा, मांस, हैचरी या मिश्र — चुनें। डैशबोर्ड के मुख्य आँकड़े उसी के अनुसार दिखते हैं।",
      en: "Choose your farm focus — Eggs, Meat, Hatchery, or Mixed. Your dashboard highlights metrics tailored to your setup.",
    },
    readyChecklist: {
      mr: [
        "तुमचा मुख्य व्यवसाय: अंडी, मांस (ब्रॉयलर/गावरान) किंवा पिल्ले उबवणी",
        "फार्मचे किंवा शेडचे छोटे नाव (उदा. सुरवे गावरान फार्म)",
      ],
      hi: [
        "आपका मुख्य व्यवसाय: अंडे, मांस (ब्रॉयलर/गावरान) या चूज़े हैचिंग",
        "फार्म या शेड का छोटा नाम (उदा. सुर्वे गावरान फार्म)",
      ],
      en: [
        "Your main focus: eggs, meat (broiler/country), or chick hatchery",
        "A short name for your farm or shed (e.g. Surve Gavran Farm)",
      ],
    },
    target: "farm-type",
  },
  {
    id: 2,
    code: "02",
    title: {
      mr: "नवीन बॅच तयार करा",
      hi: "नया बैच बनाएँ",
      en: "Create a New Batch",
    },
    summary: {
      mr: "शेडमध्ये नवीन पिल्ले किंवा कोंबड्या आल्या की बॅच तयार करतात. यावरून एकूण पक्षी संख्या आणि लसीकरण वेळापत्रक ठरते.",
      hi: "शेड में नए चूज़े या मुर्गियाँ आने पर बैच बनाते हैं। इसी से कुल पक्षी संख्या और टीकाकरण अनुसूची तय होती है।",
      en: "Whenever new chicks or birds arrive in a shed, add a batch. This tracks your total flock count and generates vaccination schedules.",
    },
    readyChecklist: {
      mr: [
        "कोंबड्यांची जात (गावरान, सोनाली, सातपुडा, कावेरी, कडकनाथ)",
        "एकूण पक्ष्यांची संख्या आणि पिल्लांचे आजचे वय (दिवस)",
      ],
      hi: [
        "मुर्गियों की नस्ल (गावरान, सोनाली, सातपुडा, कावेरी, कड़कनाथ)",
        "कुल पक्षियों की संख्या और चूज़ों की आज की उम्र (दिन)",
      ],
      en: [
        "Bird breed (Gavran, Sonali, Satpuda, Kaveri, Kadaknath)",
        "Total bird count and current chick age (in days)",
      ],
    },
    target: "batch",
    practiceKind: "batch",
  },
  {
    id: 3,
    code: "03",
    title: {
      mr: "आजचे उत्पादन नोंदवा",
      hi: "आज का उत्पादन दर्ज करें",
      en: "Record Today's Eggs",
    },
    summary: {
      mr: "सकाळ-संध्याकाळ गोळा केलेली अंडी आणि फुटलेली अंडी रोज लिहिली की उत्पादन दर (%) आणि शिल्लक साठा अचूक राहतो.",
      hi: "सुबह-शाम इकट्ठा किए गए अंडे और टूटे अंडे रोज़ लिखने से उत्पादन दर (%) और शेष स्टॉक सटीक रहता है।",
      en: "Log good and broken eggs collected daily so your lay rate (%) and remaining egg stock stay accurate.",
    },
    readyChecklist: {
      mr: ["आज गोळा केलेल्या चांगल्या अंड्यांची संख्या", "फुटलेली किंवा खराब झालेली अंडी (असल्यास)"],
      hi: ["आज इकट्ठा किए गए अच्छे अंडों की संख्या", "टूटे या खराब हुए अंडे (यदि हों)"],
      en: ["Count of good eggs collected today", "Broken or damaged eggs (if any)"],
    },
    target: "eggs",
    practiceKind: "eggs",
  },
  {
    id: 4,
    code: "04",
    title: {
      mr: "खाद्य वापर नोंदवा",
      hi: "चारा उपयोग दर्ज करें",
      en: "Record Feed Usage",
    },
    summary: {
      mr: "आज गोदामातून पक्ष्यांना किती किलो खाद्य दिले ते नोंदवा. शिल्लक खाद्य साठा कमी होताच ॲप आपोआप सूचना देते.",
      hi: "आज गोदाम से पक्षियों को कितना किलो चारा दिया गया, दर्ज करें। स्टॉक कम होते ही ऐप अपने आप सूचना देता है।",
      en: "Log how many kg of feed you gave your flock today. The app automatically alerts you when feed stock runs low.",
    },
    readyChecklist: {
      mr: [
        "आज टाकलेल्या खाद्याचे वजन (किलोमध्ये)",
        "खाद्य प्रकार (स्टार्टर, ग्रोअर, लेयर किंवा घरगुती मका-कोंडा)",
      ],
      hi: [
        "आज दिए गए चारे का वजन (किलो में)",
        "चारे का प्रकार (स्टार्टर, ग्रोअर, लेयर या घरेलू मिश्रण)",
      ],
      en: [
        "Weight of feed used today (in kg)",
        "Feed type (Starter, Grower, Layer, or homemade grain mix)",
      ],
    },
    target: "feed",
    practiceKind: "feed",
  },
  {
    id: 5,
    code: "05",
    title: {
      mr: "विक्रीची नोंद करा",
      hi: "बिक्री दर्ज करें",
      en: "Record a Sale",
    },
    summary: {
      mr: "ट्रे किंवा सुटी अंडी, तसेच पक्षी विकल्याची नोंद करा. रोख/UPI आणि ग्राहकाची बाकी उधारी एकाच वेळी मोजली जाते.",
      hi: "ट्रे या खुले अंडे और पक्षी बिक्री दर्ज करें। नकद/UPI और ग्राहक की उधारी एक साथ गिनी जाती है।",
      en: "Log tray/loose egg sales or live bird sales. Cash/UPI received and pending customer credit are tracked together.",
    },
    readyChecklist: {
      mr: [
        "विकलेली संख्या (अंडी ट्रे / नग किंवा पक्षी)",
        "प्रती नग/किलो दर (₹) आणि आत्ता मिळालेली रक्कम",
      ],
      hi: [
        "बेची गई संख्या (अंडे ट्रे / नग या पक्षी)",
        "प्रति नग/किलो दर (₹) और अभी मिली राशि",
      ],
      en: [
        "Quantity sold (egg trays / pieces or birds)",
        "Rate per unit/kg (₹) and amount received now",
      ],
    },
    target: "sale",
    practiceKind: "sale",
  },
  {
    id: 6,
    code: "06",
    title: {
      mr: "डॅशबोर्ड आणि रिपोर्ट पहा",
      hi: "डैशबोर्ड और रिपोर्ट देखें",
      en: "View Dashboard & Reports",
    },
    summary: {
      mr: "वरील सर्व नोंदींनंतर तुमचे एकूण पक्षी, अंडी, खाद्य साठा आणि विक्रीचे आकडे लगेच अपडेट होतात — हाच खरा स्मार्ट ट्रॅकर आहे.",
      hi: "उपरोक्त सभी प्रविष्टियों के बाद कुल पक्षी, अंडे, चारा स्टॉक और बिक्री के आँकड़े तुरंत अपडेट होते हैं — यही स्मार्ट ट्रैकर है।",
      en: "After each entry, your total birds, eggs, feed stock, and sales update instantly on the dashboard.",
    },
    readyChecklist: {
      mr: [
        "रोज रात्री किंवा कामाच्या शेवटी 5 सेकंदांची तपासणी",
        "आठवडा/महिन्याचे नफा-तोटा व FCR अहवाल पाहणे",
      ],
      hi: [
        "रोज़ रात या काम के बाद 5 सेकंड की जाँच",
        "साप्ताहिक/मासिक लाभ-हानि व FCR रिपोर्ट देखना",
      ],
      en: [
        "Quick 5-second check every evening after farm work",
        "Review weekly/monthly profit-loss and FCR reports",
      ],
    },
    target: "dashboard",
  },
];

const FARM_TYPE_CARDS: {
  id: SampleFarmTypeId;
  label: Record<Lang, string>;
  desc: Record<Lang, string>;
  icon: typeof Egg;
}[] = [
  {
    id: "eggs",
    label: { mr: "अंडी उत्पादन", hi: "अंडा उत्पादन", en: "Egg Production" },
    desc: {
      mr: "रोजची अंडी, ट्रे मोजणी व लेयर दर",
      hi: "रोज़ के अंडे, ट्रे गिनती व लेयर दर",
      en: "Daily eggs, trays & layer rate",
    },
    icon: Egg,
  },
  {
    id: "meat",
    label: { mr: "मांस उत्पादन", hi: "मांस उत्पादन", en: "Meat Production" },
    desc: {
      mr: "वजन वाढ, FCR व बॅच विक्री",
      hi: "वजन वृद्धि, FCR व बैच बिक्री",
      en: "Weight gain, FCR & batch sales",
    },
    icon: Layers,
  },
  {
    id: "hatchery",
    label: { mr: "हॅचरी", hi: "हैचरी", en: "Hatchery" },
    desc: {
      mr: "इनक्युबेटर अंडी व पिल्ले उबवणी",
      hi: "इनक्यूबेटर अंडे व चूज़े हैचिंग",
      en: "Incubator eggs & chick hatching",
    },
    icon: Sparkles,
  },
  {
    id: "mixed",
    label: { mr: "मिश्र फार्म", hi: "मिश्र फार्म", en: "Mixed Farm" },
    desc: {
      mr: "अंडी, पक्षी व उबवणी एकत्र हिशोब",
      hi: "अंडे, पक्षी व हैचिंग का संयुक्त हिसाब",
      en: "Eggs, birds & hatchery together",
    },
    icon: TrendingUp,
  },
];

const INITIAL_METRICS = {
  birds: 250,
  eggs: 148,
  feedKg: 380,
  salesRs: 2450,
};

type PracticeLogItem = {
  id: string;
  kind: PracticeKind;
  title: string;
  detail: string;
};

export function InteractiveCoach() {
  useTranslationReady();
  const lang = useLang();
  const pick = (mr: string, en: string, hi: string) =>
    lang === "en" ? en : lang === "hi" ? hi : mr;

  const fmtDisplay = (val: number) => fmtNum(val);
  const fmtDigit = (val: number) => String(val);

  const [selectedFarmType, setSelectedFarmType] = useState<SampleFarmTypeId>("mixed");
  const [activeStepId, setActiveStepId] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [completedPractice, setCompletedPractice] = useState<PracticeKind[]>([]);
  const [highlightedTarget, setHighlightedTarget] = useState<CoachTarget | null>(null);

  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const [activityLog, setActivityLog] = useState<PracticeLogItem[]>([]);
  const [openPractice, setOpenPractice] = useState<PracticeKind | null>(null);

  // Practice form controlled values
  const [batchName, setBatchName] = useState("नवीन गावरान बॅच");
  const [batchBreed, setBatchBreed] = useState<string>(SAMPLE_BREEDS[0].value);
  const [batchBirds, setBatchBirds] = useState("50");

  const [eggsCollected, setEggsCollected] = useState("42");
  const [eggsBroken, setEggsBroken] = useState("2");

  const [feedUsed, setFeedUsed] = useState("25");
  const [feedName, setFeedName] = useState<string>(FEED_OPTIONS[0].value);

  const [saleItem, setSaleItem] = useState<"अंडी" | "पक्षी">("अंडी");
  const [saleQty, setSaleQty] = useState("60");
  const [saleRate, setSaleRate] = useState("10");
  const [saleBuyer, setSaleBuyer] = useState("पाटील किराणा");

  const sandboxRef = useRef<HTMLDivElement>(null);
  const targetRefs = useRef<Record<CoachTarget, HTMLDivElement | HTMLButtonElement | null>>({
    "farm-type": null,
    batch: null,
    eggs: null,
    feed: null,
    sale: null,
    dashboard: null,
  });

  useEffect(() => {
    if (!highlightedTarget) return;
    const timer = window.setTimeout(() => {
      setHighlightedTarget(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [highlightedTarget]);

  const currentStep = (COACH_STEPS.find((s) => s.id === activeStepId) ?? COACH_STEPS[0])!;

  const breedLabel = (val: string) => {
    const found = SAMPLE_BREEDS.find((b) => b.value === val);
    return found ? found[lang] : val;
  };
  const feedLabel = (val: string) => {
    const found = FEED_OPTIONS.find((f) => f.value === val);
    return found ? found[lang] : val;
  };
  const saleItemLabel = (val: "अंडी" | "पक्षी") =>
    val === "अंडी" ? pick("अंडी", "eggs", "अंडे") : pick("पक्षी", "birds", "पक्षी");

  const markStepDone = (stepId: number) => {
    setCompletedSteps((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  };

  const markPracticeDone = (kind: PracticeKind, stepId: 2 | 3 | 4 | 5) => {
    setCompletedPractice((prev) => (prev.includes(kind) ? prev : [...prev, kind]));
    markStepDone(stepId);
  };

  const resetAllDemo = () => {
    setSelectedFarmType("mixed");
    setActiveStepId(1);
    setCompletedSteps([]);
    setCompletedPractice([]);
    setHighlightedTarget(null);
    setMetrics(INITIAL_METRICS);
    setActivityLog([]);
    setOpenPractice(null);
    toast.success(
      pick(
        "सराव डेमो पुन्हा सुरुवातीपासून सज्ज आहे",
        "Practice demo reset to the beginning",
        "अभ्यास डेमो फिर से शुरुआत से तैयार है",
      ),
    );
  };

  const scrollToDemoStart = () => {
    setActiveStepId(1);
    sandboxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleFindButton = (target: CoachTarget) => {
    setHighlightedTarget(target);
    const el = targetRefs.current[target];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (target === "dashboard") {
      markStepDone(6);
    }
  };

  const handleSelectFarmType = (id: SampleFarmTypeId, label: string) => {
    setSelectedFarmType(id);
    setHighlightedTarget(null);
    markStepDone(1);
    if (activeStepId === 1) {
      setActiveStepId(2);
    }
    toast.success(
      pick(
        `"${label}" निवडले (फक्त सराव)`,
        `Selected "${label}" (practice only)`,
        `"${label}" चुना गया (केवल अभ्यास)`,
      ),
    );
  };

  const handleBatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const addCount = Math.max(1, Math.round(Number(batchBirds) || 0));
    setMetrics((m) => ({ ...m, birds: m.birds + addCount }));
    markPracticeDone("batch", 2);
    const bLabel = breedLabel(batchBreed);
    setActivityLog((log) => [
      {
        id: `b-${Date.now()}`,
        kind: "batch",
        title: `${pick("नवीन बॅच", "New batch", "नया बैच")}: ${batchName.trim() || bLabel}`,
        detail: `+${fmtDisplay(addCount)} ${pick("पक्षी", "birds", "पक्षी")} (${bLabel})`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(3);
    toast.success(
      pick(
        `नमुना बॅच जोडली · एकूण पक्षी ${fmtDisplay(metrics.birds + addCount)}`,
        `Sample batch added · Total birds ${fmtDisplay(metrics.birds + addCount)}`,
        `नमूना बैच जोड़ा गया · कुल पक्षी ${fmtDisplay(metrics.birds + addCount)}`,
      ),
    );
  };

  const handleEggsSubmit = (e: FormEvent) => {
    e.preventDefault();
    const collected = Math.max(1, Math.round(Number(eggsCollected) || 0));
    const broken = Math.max(0, Math.round(Number(eggsBroken) || 0));
    setMetrics((m) => ({ ...m, eggs: m.eggs + collected }));
    markPracticeDone("eggs", 3);
    setActivityLog((log) => [
      {
        id: `e-${Date.now()}`,
        kind: "eggs",
        title: pick("आजचे अंडी उत्पादन", "Today's egg production", "आज का अंडा उत्पादन"),
        detail: `+${fmtDisplay(collected)} ${pick("अंडी", "eggs", "अंडे")}${
          broken > 0
            ? ` (${pick("फुटलेली", "broken", "टूटे")}: ${fmtDisplay(broken)})`
            : ""
        }`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(4);
    toast.success(
      pick(
        `नमुना अंडी जोडली · आजची अंडी ${fmtDisplay(metrics.eggs + collected)}`,
        `Sample eggs added · Today's eggs ${fmtDisplay(metrics.eggs + collected)}`,
        `नमूना अंडे जोड़े गए · आज के अंडे ${fmtDisplay(metrics.eggs + collected)}`,
      ),
    );
  };

  const handleFeedSubmit = (e: FormEvent) => {
    e.preventDefault();
    const used = Math.max(1, Math.round(Number(feedUsed) || 0));
    const nextFeed = Math.max(0, metrics.feedKg - used);
    setMetrics((m) => ({ ...m, feedKg: nextFeed }));
    markPracticeDone("feed", 4);
    setActivityLog((log) => [
      {
        id: `f-${Date.now()}`,
        kind: "feed",
        title: `${pick("खाद्य वापर", "Feed used", "चारा उपयोग")} (${feedLabel(feedName)})`,
        detail: pick(
          `-${fmtDisplay(used)} kg वापरले · शिल्लक ${fmtDisplay(nextFeed)} kg`,
          `-${fmtDisplay(used)} kg used · Left ${fmtDisplay(nextFeed)} kg`,
          `-${fmtDisplay(used)} kg उपयोग · शेष ${fmtDisplay(nextFeed)} kg`,
        ),
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(5);
    toast.success(
      pick(
        `नमुना खाद्य नोंदवले · शिल्लक साठा ${fmtDisplay(nextFeed)} kg`,
        `Sample feed logged · Remaining stock ${fmtDisplay(nextFeed)} kg`,
        `नमूना चारा दर्ज · शेष स्टॉक ${fmtDisplay(nextFeed)} kg`,
      ),
    );
  };

  const saleTotal = Math.max(0, Math.round((Number(saleQty) || 0) * (Number(saleRate) || 0)));

  const handleSaleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (saleTotal <= 0) {
      toast.error(
        pick("संख्या आणि दर भरा", "Enter quantity and rate", "संख्या और दर भरें"),
      );
      return;
    }
    const nextSales = metrics.salesRs + saleTotal;
    setMetrics((m) => ({ ...m, salesRs: nextSales }));
    markPracticeDone("sale", 5);
    markStepDone(6);
    setActivityLog((log) => [
      {
        id: `s-${Date.now()}`,
        kind: "sale",
        title: `${pick("विक्री", "Sale", "बिक्री")}: ${saleBuyer.trim() || pick("ग्राहक", "Customer", "ग्राहक")}`,
        detail: `${saleQty} ${saleItemLabel(saleItem)} · +₹${fmtDisplay(saleTotal)}`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(6);
    toast.success(
      pick(
        `नमुना विक्री नोंदवली · एकूण ₹${fmtDisplay(nextSales)}`,
        `Sample sale recorded · Total ₹${fmtDisplay(nextSales)}`,
        `नमूना बिक्री दर्ज · कुल ₹${fmtDisplay(nextSales)}`,
      ),
    );
  };

  const selectedFarmLabel =
    FARM_TYPE_CARDS.find((c) => c.id === selectedFarmType)?.label[lang] ??
    pick("मिश्र फार्म", "Mixed Farm", "मिश्र फार्म");

  const highlightRingClass =
    "ring-4 ring-gold shadow-[0_0_0_6px_rgba(242,196,90,0.42)] animate-pulse relative z-10";

  return (
    <div data-no-translate className="grid gap-6">
      {/* 1. Demo intro banner */}
      <section className="relative overflow-hidden rounded-3xl border border-primary-deep bg-pine p-5 text-pine-foreground shadow-card animate-rise sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 size-48 rounded-full bg-white/5 blur-2xl"
        />

        <div className="relative z-10 grid gap-4">
          <p className="text-xs font-extrabold text-gold sm:text-sm">
            {pick(
              "GAVRAN FARM · मोफत सराव डेमो",
              "GAVRAN FARM · FREE GUIDED DEMO",
              "GAVRAN FARM · मुफ़्त अभ्यास डेमो",
            )}
          </p>

          <div className="grid gap-2">
            <h1 className="max-w-2xl text-balance font-display text-2xl font-extrabold leading-tight text-pine-foreground sm:text-4xl">
              {pick(
                "खरेदीआधी स्वतः वापरून पाहा",
                "Try it yourself before you buy",
                "खरीदने से पहले खुद चलाकर देखें",
              )}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-pine-foreground/85 sm:text-base">
              {pick(
                "बॅच, अंडी, खाद्य आणि विक्रीच्या नमुना नोंदी करून पाहा. ईमेल नाही, पासवर्ड नाही, पेमेंट नाही—हा फक्त सुरक्षित सराव आहे.",
                "Practice sample entries for batches, eggs, feed, and sales. No email, no password, no payment — just safe hands-on practice.",
                "बैच, अंडे, चारा और बिक्री की नमूना प्रविष्टियाँ करके देखें। न ईमेल, न पासवर्ड, न भुगतान — यह सिर्फ सुरक्षित अभ्यास है।",
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToDemoStart}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gold px-5 py-2.5 text-sm font-extrabold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-[0.98]"
            >
              <span>
                {pick("डेमो सुरू करा ↓", "Start Demo ↓", "डेमो शुरू करें ↓")}
              </span>
              <ArrowDown className="size-4" />
            </button>

            <UserGuide
              label="वापरण्याची मार्गदर्शिका ↗"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-pine-foreground transition-colors hover:bg-white/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-xs font-bold text-pine-foreground/90 sm:text-sm">
            <span>
              {pick(
                "✓ ईमेल / पासवर्ड नाही",
                "✓ No email / password",
                "✓ ईमेल / पासवर्ड नहीं",
              )}
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{pick("✓ नमुना डेटा", "✓ Sample data", "✓ नमूना डेटा")}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{pick("✓ कोणताही शुल्क नाही", "✓ Free to try", "✓ कोई शुल्क नहीं")}</span>
          </div>
        </div>
      </section>

      {/* 2. Sandbox practice section */}
      <section ref={sandboxRef} id="coach-sandbox" className="grid gap-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-primary sm:text-2xl">
              {pick(
                "तुमचा फार्म कसा दिसेल?",
                "How will your farm look?",
                "आपका फार्म कैसा दिखेगा?",
              )}
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {pick(
                "मोफत सराव डेमो · सराव करून लगेच बदल पहा",
                "Free practice demo · try entries and see instant updates",
                "मुफ़्त अभ्यास डेमो · अभ्यास करें और तुरंत बदलाव देखें",
              )}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetAllDemo}
            className="shrink-0 whitespace-nowrap border-primary/25 bg-card font-bold text-primary hover:bg-tint-amber/40"
          >
            <RotateCcw className="size-3.5" />
            <span>{pick("↻ पुन्हा सुरुवात", "↻ Start over", "↻ फिर शुरू करें")}</span>
          </Button>
        </div>

        {/* Notice bar */}
        <div className="rounded-2xl border border-alert-line bg-alert px-4 py-3 text-xs font-semibold text-alert-ink sm:text-sm">
          {pick(
            "सर्व आकडे काल्पनिक आहेत. तुमच्या खऱ्या फार्मशी किंवा अकाउंटशी कोणताही संबंध नाही",
            "All numbers shown here are sample data and do not affect your real farm or account.",
            "सभी आँकड़े काल्पनिक हैं। इनका आपके असली फार्म या खाते से कोई संबंध नहीं है।",
          )}
        </div>

        {/* How to use the demo: 3 simple steps */}
        <div className="rounded-3xl border border-card-line bg-card p-4 shadow-card sm:p-5">
          <h3 className="font-display text-base font-extrabold text-primary sm:text-lg">
            {pick(
              "डेमो कसा वापरायचा? 3 सोप्या गोष्टी",
              "How to use the demo? 3 simple steps",
              "डेमो कैसे चलाएँ? 3 आसान चरण",
            )}
          </h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-card-line bg-background p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine font-display text-sm font-extrabold text-gold tabular-nums">
                01
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">
                  {pick("फार्म प्रकार निवडा", "Pick farm type", "फार्म प्रकार चुनें")}
                </div>
                <div className="text-xs text-muted-foreground">
                  {pick(
                    "अंडी, मांस, हॅचरी किंवा मिश्र",
                    "Eggs, meat, hatchery, or mixed",
                    "अंडे, मांस, हैचरी या मिश्र",
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-card-line bg-background p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine font-display text-sm font-extrabold text-gold tabular-nums">
                02
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">
                  {pick("नमुना फॉर्म भरा", "Fill sample form", "नमूना फ़ॉर्म भरें")}
                </div>
                <div className="text-xs text-muted-foreground">
                  {pick(
                    "बॅच, अंडी, खाद्य किंवा विक्री",
                    "Batch, eggs, feed, or sale",
                    "बैच, अंडे, चारा या बिक्री",
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-card-line bg-background p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine font-display text-sm font-extrabold text-gold tabular-nums">
                03
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">
                  {pick("बदललेले आकडे पाहा", "See updated numbers", "बदले आँकड़े देखें")}
                </div>
                <div className="text-xs text-muted-foreground">
                  {pick(
                    "डॅशबोर्डवर थेट हिशोब अपडेट",
                    "Live dashboard totals update",
                    "डैशबोर्ड पर तुरंत हिसाब अपडेट",
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6-step tracker */}
        <div className="rounded-3xl border border-primary-deep bg-pine p-4 text-pine-foreground shadow-card sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-pine-foreground sm:text-xl">
                {pick(
                  "फार्म ट्रॅकर स्वतः शिकून घ्या",
                  "Learn the Farm Tracker yourself",
                  "फार्म ट्रैकर खुद सीखें",
                )}
              </h3>
              <p className="text-xs font-semibold text-gold sm:text-sm">
                {pick("तुमचा शिकण्याचा मार्ग", "Your learning path", "आपकी सीखने की राह")}
              </p>
            </div>
            <span className="text-xs font-bold text-pine-foreground/85 tabular-nums">
              {fmtDigit(completedSteps.length)} / {fmtDigit(6)}{" "}
              {pick("पूर्ण", "done", "पूर्ण")}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {COACH_STEPS.map((step) => {
              const isSelected = activeStepId === step.id;
              const isDone = completedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors sm:text-sm",
                    isSelected
                      ? "border-gold bg-gold text-gold-foreground shadow-sm"
                      : isDone
                        ? "border-gold/45 bg-primary-deep text-pine-foreground hover:bg-white/10"
                        : "border-white/15 bg-white/5 text-pine-foreground/90 hover:bg-white/10",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-lg text-[11px] font-extrabold tabular-nums",
                        isSelected
                          ? "bg-pine text-gold"
                          : isDone
                            ? "bg-gold text-gold-foreground"
                            : "bg-white/10 text-pine-foreground",
                      )}
                    >
                      {step.code}
                    </span>
                    <span className="truncate">{step.title[lang]}</span>
                  </span>
                  {isDone ? (
                    <Check
                      className={cn("size-4 shrink-0", isSelected ? "text-pine" : "text-gold")}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active step detail card */}
        <div className="rounded-3xl border border-card-line bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-gold-deep tabular-nums sm:text-sm">
              {pick("पायरी", "Step", "चरण")} {fmtDigit(currentStep.id)} / {fmtDigit(6)}
            </span>
            {completedSteps.includes(currentStep.id) ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-tint-green-ink">
                <Check className="size-3.5" />
                {pick("सराव पूर्ण", "Practice done", "अभ्यास पूर्ण")}
              </span>
            ) : null}
          </div>

          <h4 className="mt-1 font-display text-lg font-extrabold text-primary sm:text-xl">
            {currentStep.title[lang]}
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {currentStep.summary[lang]}
          </p>

          <div className="mt-4 rounded-2xl border border-card-line bg-background p-3.5">
            <div className="text-xs font-extrabold text-primary sm:text-sm">
              {pick(
                "खऱ्या ॲपमध्ये काय तयार ठेवावे?",
                "What to keep ready in the real app?",
                "असली ऐप में क्या तैयार रखें?",
              )}
            </div>
            <ul className="mt-2 grid gap-1.5">
              {currentStep.readyChecklist[lang].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-foreground sm:text-sm"
                >
                  <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleFindButton(currentStep.target)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gold px-4 py-2 text-xs font-extrabold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-[0.98] sm:text-sm"
            >
              <Zap className="size-4" />
              <span>
                {pick(
                  "⚡ बटण कुठे आहे?",
                  "⚡ Where is the button?",
                  "⚡ बटन कहाँ है?",
                )}
              </span>
            </button>

            {currentStep.practiceKind ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setOpenPractice(currentStep.practiceKind!)}
                className="min-h-[42px] whitespace-nowrap rounded-xl px-4 text-xs font-bold sm:text-sm"
              >
                {pick("आत्ताच फॉर्म उघडा", "Open form now", "अभी फ़ॉर्म खोलें")}
              </Button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setActiveStepId(1);
                setHighlightedTarget(null);
                toast.info(
                  pick(
                    "पायरी 1 पासून पुन्हा शिकूया",
                    "Restarting walkthrough from Step 1",
                    "चरण 1 से फिर सीखते हैं",
                  ),
                );
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-card-line bg-background px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-muted sm:text-sm"
            >
              <RotateCcw className="size-3.5" />
              <span>{pick("↻ पुन्हा शिकू", "↻ Review again", "↻ फिर सीखें")}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. Sample dashboard & practice forms */}
      <section className="grid gap-4">
        {/* 4 farm type cards */}
        <div
          ref={(el) => {
            targetRefs.current["farm-type"] = el;
          }}
          className={cn(
            "rounded-3xl border border-card-line bg-card p-4 shadow-card transition-all sm:p-5",
            highlightedTarget === "farm-type" && highlightRingClass,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-extrabold text-primary sm:text-lg">
              {pick("फार्मचा प्रकार निवडा", "Choose farm type", "फार्म का प्रकार चुनें")}
            </h3>
            {highlightedTarget === "farm-type" ? (
              <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold text-gold-foreground">
                {pick("👇 इथे प्रकार निवडा", "👇 Choose type here", "👇 यहाँ प्रकार चुनें")}
              </span>
            ) : null}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {FARM_TYPE_CARDS.map((card) => {
              const Icon = card.icon;
              const active = selectedFarmType === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectFarmType(card.id, card.label[lang])}
                  className={cn(
                    "flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all",
                    active
                      ? "border-pine bg-pine text-pine-foreground shadow-sm"
                      : "border-card-line bg-background text-foreground hover:border-primary/40 hover:bg-tint-green/40",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-xl",
                      active ? "bg-gold text-gold-foreground" : "bg-tint-green text-tint-green-ink",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="mt-0.5 text-sm font-extrabold leading-tight">
                    {card.label[lang]}
                  </span>
                  <span
                    className={cn(
                      "text-[11px] leading-snug",
                      active ? "text-pine-foreground/80" : "text-muted-foreground",
                    )}
                  >
                    {card.desc[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sample dashboard */}
        <div
          ref={(el) => {
            targetRefs.current.dashboard = el;
          }}
          className={cn(
            "rounded-3xl border border-card-line bg-card p-4 shadow-card transition-all sm:p-5",
            highlightedTarget === "dashboard" && highlightRingClass,
          )}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-primary sm:text-xl">
                {pick("तुमचा नमुना डॅशबोर्ड", "Your Sample Dashboard", "आपका नमूना डैशबोर्ड")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {pick(
                  `निवडलेला प्रकार: ${selectedFarmLabel} · खालचे सराव फॉर्म भरल्यावर आकडे लगेच बदलतात`,
                  `Selected type: ${selectedFarmLabel} · numbers update immediately as you submit forms below`,
                  `चुना गया प्रकार: ${selectedFarmLabel} · नीचे के अभ्यास फ़ॉर्म भरते ही आँकड़े तुरंत बदलते हैं`,
                )}
              </p>
            </div>
            {highlightedTarget === "dashboard" ? (
              <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold text-gold-foreground">
                {pick(
                  "👇 थेट बदललेले आकडे पहा",
                  "👇 See updated totals here",
                  "👇 तुरंत बदले आँकड़े देखें",
                )}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-card-line bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground sm:text-sm">
                  {pick("एकूण पक्षी", "Total Birds", "कुल पक्षी")}
                </span>
                <span className="grid size-8 place-items-center rounded-xl bg-tint-sky text-tint-sky-ink">
                  <Layers className="size-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-2xl font-extrabold text-foreground tabular-nums sm:text-3xl">
                {fmtDisplay(metrics.birds)}
              </div>
            </div>

            <div className="rounded-2xl border border-card-line bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground sm:text-sm">
                  {pick("आजची अंडी", "Today's Eggs", "आज के अंडे")}
                </span>
                <span className="grid size-8 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
                  <Egg className="size-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-2xl font-extrabold text-foreground tabular-nums sm:text-3xl">
                {fmtDisplay(metrics.eggs)}
              </div>
            </div>

            <div className="rounded-2xl border border-card-line bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground sm:text-sm">
                  {pick("खाद्य साठा", "Feed Stock", "चारा स्टॉक")}
                </span>
                <span className="grid size-8 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
                  <Wheat className="size-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-2xl font-extrabold text-foreground tabular-nums sm:text-3xl">
                {fmtDisplay(metrics.feedKg)} kg
              </div>
            </div>

            <div className="rounded-2xl border border-primary-deep bg-pine p-4 text-pine-foreground">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-pine-foreground/85 sm:text-sm">
                  {pick("विक्री नोंद", "Total Sales", "कुल बिक्री")}
                </span>
                <span className="grid size-8 place-items-center rounded-xl bg-gold text-gold-foreground">
                  <ShoppingCart className="size-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-2xl font-extrabold text-gold tabular-nums sm:text-3xl">
                ₹{fmtDisplay(metrics.salesRs)}
              </div>
            </div>
          </div>

          {activityLog.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-card-line bg-background p-3.5">
              <div className="text-xs font-extrabold text-primary">
                {pick(
                  "तुमच्या आत्ताच्या नमुना नोंदी (फक्त सरावासाठी)",
                  "Your recent sample entries (practice only)",
                  "आपकी हालिया नमूना प्रविष्टियाँ (केवल अभ्यास)",
                )}
              </div>
              <ul className="mt-2 divide-y">
                {activityLog.slice(0, 4).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-foreground">{entry.title}</span>
                    <span className="font-bold text-tint-green-ink tabular-nums">
                      {entry.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/* Try it yourself (0/4 done) */}
        <div className="rounded-3xl border border-card-line bg-card p-4 shadow-card sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-primary">
                {pick(
                  `आता स्वतः नोंद करून पाहा (${fmtDigit(completedPractice.length)}/${fmtDigit(4)} पूर्ण)`,
                  `Now try an entry yourself (${fmtDigit(completedPractice.length)}/${fmtDigit(4)} done)`,
                  `अब खुद प्रविष्टि करके देखें (${fmtDigit(completedPractice.length)}/${fmtDigit(4)} पूर्ण)`,
                )}
              </h3>
              <p className="text-xs text-muted-foreground">
                {pick(
                  "कोणत्याही बटनावर क्लिक करा, नमुना फॉर्म भरा आणि वरील डॅशबोर्डवर बदल पहा (खऱ्या खात्यात सेव्ह होणार नाही).",
                  "Tap any button below, fill the sample form, and watch the dashboard update (nothing is saved to your real account).",
                  "नीचे किसी भी बटन पर क्लिक करें, नमूना फ़ॉर्म भरें और ऊपर डैशबोर्ड पर बदलाव देखें (असली खाते में सेव नहीं होगा)।",
                )}
              </p>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <button
              ref={(el) => {
                targetRefs.current.batch = el;
              }}
              type="button"
              onClick={() => {
                setHighlightedTarget(null);
                setOpenPractice("batch");
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all hover:border-primary/40 hover:bg-tint-sky/35",
                completedPractice.includes("batch")
                  ? "border-success/40 bg-tint-green/40"
                  : "border-card-line bg-background",
                highlightedTarget === "batch" && highlightRingClass,
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-sky text-tint-sky-ink">
                  <Layers className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-foreground">
                    {pick("नवीन बॅच तयार करा", "Create New Batch", "नया बैच बनाएँ")}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {pick("पक्षी संख्या वाढते", "Flock count increases", "पक्षी संख्या बढ़ती है")}
                  </span>
                </span>
              </span>
              {completedPractice.includes("batch") ? (
                <Check className="size-4 shrink-0 text-success" />
              ) : null}
            </button>

            <button
              ref={(el) => {
                targetRefs.current.eggs = el;
              }}
              type="button"
              onClick={() => {
                setHighlightedTarget(null);
                setOpenPractice("eggs");
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all hover:border-primary/40 hover:bg-tint-amber/35",
                completedPractice.includes("eggs")
                  ? "border-success/40 bg-tint-green/40"
                  : "border-card-line bg-background",
                highlightedTarget === "eggs" && highlightRingClass,
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
                  <Egg className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-foreground">
                    {pick("आजचे उत्पादन नोंदवा", "Record Today's Eggs", "आज का उत्पादन दर्ज करें")}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {pick("आजची अंडी अपडेट", "Today's eggs update", "आज के अंडे अपडेट")}
                  </span>
                </span>
              </span>
              {completedPractice.includes("eggs") ? (
                <Check className="size-4 shrink-0 text-success" />
              ) : null}
            </button>

            <button
              ref={(el) => {
                targetRefs.current.feed = el;
              }}
              type="button"
              onClick={() => {
                setHighlightedTarget(null);
                setOpenPractice("feed");
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all hover:border-primary/40 hover:bg-tint-green/35",
                completedPractice.includes("feed")
                  ? "border-success/40 bg-tint-green/40"
                  : "border-card-line bg-background",
                highlightedTarget === "feed" && highlightRingClass,
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
                  <Wheat className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-foreground">
                    {pick("खाद्य वापर नोंदवा", "Record Feed Usage", "चारा उपयोग दर्ज करें")}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {pick("खाद्य साठा वजा होतो", "Feed stock decreases", "चारा स्टॉक घटता है")}
                  </span>
                </span>
              </span>
              {completedPractice.includes("feed") ? (
                <Check className="size-4 shrink-0 text-success" />
              ) : null}
            </button>

            <button
              ref={(el) => {
                targetRefs.current.sale = el;
              }}
              type="button"
              onClick={() => {
                setHighlightedTarget(null);
                setOpenPractice("sale");
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all hover:border-primary/40 hover:bg-tint-lilac/35",
                completedPractice.includes("sale")
                  ? "border-success/40 bg-tint-green/40"
                  : "border-card-line bg-background",
                highlightedTarget === "sale" && highlightRingClass,
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-lilac text-tint-lilac-ink">
                  <ShoppingCart className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-foreground">
                    {pick("विक्रीची नोंद करा", "Record a Sale", "बिक्री दर्ज करें")}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {pick("विक्री रक्कम वाढते", "Sales total increases", "बिक्री राशि बढ़ती है")}
                  </span>
                </span>
              </span>
              {completedPractice.includes("sale") ? (
                <Check className="size-4 shrink-0 text-success" />
              ) : null}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-card-line bg-background px-4 py-3">
            <p className="text-xs font-semibold text-muted-foreground sm:text-sm">
              {completedPractice.length === 4
                ? pick(
                    "शाब्बास! सर्व 4 नमुना नोंदी पूर्ण झाल्या. आता फक्त 10-अंकी मोबाईल नंबरने तुमचा खरा फार्म सुरू करा.",
                    "Great job! You completed all 4 sample entries. Start your real farm now with just your 10-digit mobile number.",
                    "शाबाश! सभी 4 नमूना प्रविष्टियाँ पूरी हो गईं। अब केवल 10-अंकों के मोबाइल नंबर से अपना असली फार्म शुरू करें।",
                  )
                : pick(
                    "सराव पूर्ण झाल्यावर फक्त 10-अंकी मोबाईल नंबरने तुमचा खरा फार्म सुरू करा आणि डेटा क्लाउडवर सुरक्षित ठेवा.",
                    "Once done practicing, start your real farm with just your 10-digit mobile number and keep data backed up safely.",
                    "अभ्यास पूरा होने पर केवल 10-अंकों के मोबाइल नंबर से अपना असली फार्म शुरू करें और डेटा क्लाउड पर सुरक्षित रखें।",
                  )}
            </p>
            <Button asChild size="sm" variant="gold" className="shrink-0 font-extrabold">
              <Link to="/plans">
                {pick("खरा फार्म सुरू करा", "Start Real Farm", "असली फार्म शुरू करें")}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Practice Modal Forms */}
      <Dialog open={openPractice !== null} onOpenChange={(o) => !o && setOpenPractice(null)}>
        <DialogContent data-no-translate className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {openPractice === "batch"
                ? pick("नमुना बॅच जोडा", "Add Sample Batch", "नमूना बैच जोड़ें")
                : openPractice === "eggs"
                  ? pick("नमुना अंडी उत्पादन नोंदवा", "Log Sample Eggs", "नमूना अंडा उत्पादन दर्ज करें")
                  : openPractice === "feed"
                    ? pick("नमुना खाद्य वापर नोंदवा", "Log Sample Feed Usage", "नमूना चारा उपयोग दर्ज करें")
                    : pick("नमुना विक्री नोंदवा", "Record Sample Sale", "नमूना बिक्री दर्ज करें")}
            </DialogTitle>
            <DialogDescription>
              {pick(
                "हा फक्त सराव फॉर्म आहे — खऱ्या खात्यात किंवा डेटाबेसमध्ये सेव्ह होणार नाही.",
                "This is a practice form only — nothing is saved to your real account or database.",
                "यह केवल अभ्यास फ़ॉर्म है — असली खाते या डेटाबेस में सेव नहीं होगा।",
              )}
            </DialogDescription>
          </DialogHeader>

          {openPractice === "batch" ? (
            <form onSubmit={handleBatchSubmit} className="grid gap-3">
              <label className="grid gap-1">
                <span className="text-xs font-bold text-foreground">
                  {pick("बॅचचे नाव", "Batch Name", "बैच का नाम")}
                </span>
                <input
                  className="field"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  required
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("जात", "Breed", "नस्ल")}
                  </span>
                  <select
                    className="field"
                    value={batchBreed}
                    onChange={(e) => setBatchBreed(e.target.value)}
                  >
                    {SAMPLE_BREEDS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b[lang]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("पक्षी संख्या", "Bird Count", "पक्षी संख्या")}
                  </span>
                  <input
                    className="field tabular-nums"
                    type="number"
                    min="1"
                    value={batchBirds}
                    onChange={(e) => setBatchBirds(e.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="rounded-xl bg-tint-green px-3 py-2 text-xs font-bold text-tint-green-ink">
                {pick("नोंदीनंतर एकूण पक्षी:", "Total birds after saving:", "सहेजने के बाद कुल पक्षी:")}{" "}
                {fmtDisplay(metrics.birds + Math.max(0, Number(batchBirds) || 0))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  {pick("रद्द करा", "Cancel", "रद्द करें")}
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  {pick("नमुना जतन करा", "Save Sample", "नमूना सहेजें")}
                </Button>
              </div>
            </form>
          ) : null}

          {openPractice === "eggs" ? (
            <form onSubmit={handleEggsSubmit} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("आजची अंडी", "Today's Eggs", "आज के अंडे")}
                  </span>
                  <input
                    className="field tabular-nums"
                    type="number"
                    min="1"
                    value={eggsCollected}
                    onChange={(e) => setEggsCollected(e.target.value)}
                    required
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("फुटलेली अंडी", "Broken Eggs", "टूटे अंडे")}
                  </span>
                  <input
                    className="field tabular-nums"
                    type="number"
                    min="0"
                    value={eggsBroken}
                    onChange={(e) => setEggsBroken(e.target.value)}
                  />
                </label>
              </div>
              <div className="rounded-xl bg-tint-green px-3 py-2 text-xs font-bold text-tint-green-ink">
                {pick("नोंदीनंतर आजची अंडी:", "Today's eggs after saving:", "सहेजने के बाद आज के अंडे:")}{" "}
                {fmtDisplay(metrics.eggs + Math.max(0, Number(eggsCollected) || 0))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  {pick("रद्द करा", "Cancel", "रद्द करें")}
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  {pick("नमुना जतन करा", "Save Sample", "नमूना सहेजें")}
                </Button>
              </div>
            </form>
          ) : null}

          {openPractice === "feed" ? (
            <form onSubmit={handleFeedSubmit} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("खाद्य प्रकार", "Feed Type", "चारे का प्रकार")}
                  </span>
                  <select
                    className="field"
                    value={feedName}
                    onChange={(e) => setFeedName(e.target.value)}
                  >
                    {FEED_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f[lang]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("वापरलेले खाद्य (kg)", "Feed Used (kg)", "उपयोग किया चारा (kg)")}
                  </span>
                  <input
                    className="field tabular-nums"
                    type="number"
                    min="1"
                    value={feedUsed}
                    onChange={(e) => setFeedUsed(e.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="rounded-xl bg-tint-green px-3 py-2 text-xs font-bold text-tint-green-ink">
                {pick("नोंदीनंतर शिल्लक खाद्य:", "Feed left after saving:", "सहेजने के बाद शेष चारा:")}{" "}
                {fmtDisplay(Math.max(0, metrics.feedKg - Math.max(0, Number(feedUsed) || 0)))} kg
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  {pick("रद्द करा", "Cancel", "रद्द करें")}
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  {pick("नमुना जतन करा", "Save Sample", "नमूना सहेजें")}
                </Button>
              </div>
            </form>
          ) : null}

          {openPractice === "sale" ? (
            <form onSubmit={handleSaleSubmit} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("विक्री प्रकार", "Sale Item", "बिक्री प्रकार")}
                  </span>
                  <select
                    className="field"
                    value={saleItem}
                    onChange={(e) => setSaleItem(e.target.value as "अंडी" | "पक्षी")}
                  >
                    <option value="अंडी">{pick("अंडी", "Eggs", "अंडे")}</option>
                    <option value="पक्षी">{pick("पक्षी", "Birds", "पक्षी")}</option>
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("ग्राहक नाव", "Customer Name", "ग्राहक का नाम")}
                  </span>
                  <input
                    className="field"
                    value={saleBuyer}
                    onChange={(e) => setSaleBuyer(e.target.value)}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("संख्या", "Quantity", "संख्या")}
                  </span>
                  <input
                    className="field tabular-nums"
                    type="number"
                    min="1"
                    value={saleQty}
                    onChange={(e) => setSaleQty(e.target.value)}
                    required
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {pick("दर (₹)", "Rate (₹)", "दर (₹)")}
                  </span>
                  <input
                    className="field tabular-nums"
                    type="number"
                    min="1"
                    value={saleRate}
                    onChange={(e) => setSaleRate(e.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="rounded-xl bg-tint-green px-3 py-2 text-xs font-bold text-tint-green-ink">
                {pick("नमुना बिल:", "Sample bill:", "नमूना बिल:")} ₹{fmtDisplay(saleTotal)} ·{" "}
                {pick("एकूण विक्री होईल:", "Total sales will be:", "कुल बिक्री होगी:")} ₹
                {fmtDisplay(metrics.salesRs + saleTotal)}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  {pick("रद्द करा", "Cancel", "रद्द करें")}
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  {pick("नमुना जतन करा", "Save Sample", "नमूना सहेजें")}
                </Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
