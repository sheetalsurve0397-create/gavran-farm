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
import { useLang, useTranslationReady } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SAMPLE_BREEDS = ["गावरान", "सोनाली", "सातपुडा", "कावेरी", "कडकनाथ"] as const;

type CoachTarget = "farm-type" | "batch" | "eggs" | "feed" | "sale" | "dashboard";
type PracticeKind = "batch" | "eggs" | "feed" | "sale";
type SampleFarmTypeId = "eggs" | "meat" | "hatchery" | "mixed";

type CoachStep = {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  code: string;
  title: string;
  summary: string;
  readyChecklist: string[];
  target: CoachTarget;
  practiceKind?: PracticeKind;
};

const COACH_STEPS: CoachStep[] = [
  {
    id: 1,
    code: "01",
    title: "फार्मचा प्रकार निवडा",
    summary:
      "तुमचा फार्म कसा आहे — अंडी, मांस, हॅचरी की मिश्र — ते निवडा. डॅशबोर्डवरील मुख्य आकडे त्याच पद्धतीने सजतात.",
    readyChecklist: [
      "तुमचा मुख्य व्यवसाय: अंडी, मांस (ब्रॉयलर/गावरान) किंवा पिल्ले उबवणी",
      "फार्मचे किंवा शेडचे छोटे नाव (उदा. सुरवे गावरान फार्म)",
    ],
    target: "farm-type",
  },
  {
    id: 2,
    code: "02",
    title: "नवीन बॅच तयार करा",
    summary:
      "शेडमध्ये नवीन पिल्ले किंवा कोंबड्या आल्या की बॅच तयार करतात. यावरून एकूण पक्षी संख्या आणि लसीकरण वेळापत्रक ठरते.",
    readyChecklist: [
      "कोंबड्यांची जात (गावरान, सोनाली, सातपुडा, कावेरी, कडकनाथ)",
      "एकूण पक्ष्यांची संख्या आणि पिल्लांचे आजचे वय (दिवस)",
    ],
    target: "batch",
    practiceKind: "batch",
  },
  {
    id: 3,
    code: "03",
    title: "आजचे उत्पादन नोंदवा",
    summary:
      "सकाळ-संध्याकाळ गोळा केलेली अंडी आणि फुटलेली अंडी रोज लिहिली की उत्पादन दर (%) आणि शिल्लक साठा अचूक राहतो.",
    readyChecklist: ["आज गोळा केलेल्या चांगल्या अंड्यांची संख्या", "फुटलेली किंवा खराब झालेली अंडी (असल्यास)"],
    target: "eggs",
    practiceKind: "eggs",
  },
  {
    id: 4,
    code: "04",
    title: "खाद्य वापर नोंदवा",
    summary:
      "आज गोदामातून पक्ष्यांना किती किलो खाद्य दिले ते नोंदवा. शिल्लक खाद्य साठा कमी होताच ॲप आपोआप सूचना देते.",
    readyChecklist: [
      "आज टाकलेल्या खाद्याचे वजन (किलोमध्ये)",
      "खाद्य प्रकार (स्टार्टर, ग्रोअर, लेयर किंवा घरगुती मका-कोंडा)",
    ],
    target: "feed",
    practiceKind: "feed",
  },
  {
    id: 5,
    code: "05",
    title: "विक्रीची नोंद करा",
    summary:
      "ट्रे किंवा सुटी अंडी, तसेच पक्षी विकल्याची नोंद करा. रोख/UPI आणि ग्राहकाची बाकी उधारी एकाच वेळी मोजली जाते.",
    readyChecklist: [
      "विकलेली संख्या (अंडी ट्रे / नग किंवा पक्षी)",
      "प्रती नग/किलो दर (₹) आणि आत्ता मिळालेली रक्कम",
    ],
    target: "sale",
    practiceKind: "sale",
  },
  {
    id: 6,
    code: "06",
    title: "डॅशबोर्ड आणि रिपोर्ट पहा",
    summary:
      "वरील सर्व नोंदींनंतर तुमचे एकूण पक्षी, अंडी, खाद्य साठा आणि विक्रीचे आकडे लगेच अपडेट होतात — हाच खरा स्मार्ट ट्रॅकर आहे.",
    readyChecklist: [
      "रोज रात्री किंवा कामाच्या शेवटी ५ सेकंदांची तपासणी",
      "आठवडा/महिन्याचे नफा-तोटा व FCR अहवाल पाहणे",
    ],
    target: "dashboard",
  },
];

const FARM_TYPE_CARDS: {
  id: SampleFarmTypeId;
  label: string;
  desc: string;
  icon: typeof Egg;
}[] = [
  {
    id: "eggs",
    label: "अंडी उत्पादन",
    desc: "रोजची अंडी, ट्रे मोजणी व लेयर दर",
    icon: Egg,
  },
  {
    id: "meat",
    label: "मांस उत्पादन",
    desc: "वजन वाढ, FCR व बॅच विक्री",
    icon: Layers,
  },
  {
    id: "hatchery",
    label: "हॅचरी",
    desc: "इनक्युबेटर अंडी व पिल्ले उबवणी",
    icon: Sparkles,
  },
  {
    id: "mixed",
    label: "मिश्र फार्म",
    desc: "अंडी, पक्षी व उबवणी एकत्र हिशोब",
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

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toMrDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)] ?? d);
}

export function InteractiveCoach() {
  useTranslationReady();
  const lang = useLang();

  const fmtDisplay = (val: number) => {
    const formatted = fmtNum(val);
    return lang === "en" ? formatted : toMrDigits(formatted);
  };

  const fmtDigit = (val: number) => (lang === "en" ? String(val) : toMrDigits(val));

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
  const [batchBreed, setBatchBreed] = useState<string>(SAMPLE_BREEDS[0]);
  const [batchBirds, setBatchBirds] = useState("50");

  const [eggsCollected, setEggsCollected] = useState("42");
  const [eggsBroken, setEggsBroken] = useState("2");

  const [feedUsed, setFeedUsed] = useState("25");
  const [feedName, setFeedName] = useState("लेयर मॅश");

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
    toast.success("सराव डेमो पुन्हा सुरुवातीपासून सज्ज आहे");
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
    toast.success(`"${label}" निवडले (फक्त सराव)`);
  };

  const handleBatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const addCount = Math.max(1, Math.round(Number(batchBirds) || 0));
    setMetrics((m) => ({ ...m, birds: m.birds + addCount }));
    markPracticeDone("batch", 2);
    setActivityLog((log) => [
      {
        id: `b-${Date.now()}`,
        kind: "batch",
        title: `नवीन बॅच: ${batchName.trim() || batchBreed}`,
        detail: `+${fmtDisplay(addCount)} पक्षी (${batchBreed})`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(3);
    toast.success(`नमुना बॅच जोडली · एकूण पक्षी ${fmtDisplay(metrics.birds + addCount)}`);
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
        title: "आजचे अंडी उत्पादन",
        detail: `+${fmtDisplay(collected)} अंडी${broken > 0 ? ` (फुटलेली: ${fmtDisplay(broken)})` : ""}`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(4);
    toast.success(`नमुना अंडी जोडली · आजची अंडी ${fmtDisplay(metrics.eggs + collected)}`);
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
        title: `खाद्य वापर (${feedName})`,
        detail: `-${fmtDisplay(used)} kg वापरले · शिल्लक ${fmtDisplay(nextFeed)} kg`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(5);
    toast.success(`नमुना खाद्य नोंदवले · शिल्लक साठा ${fmtDisplay(nextFeed)} kg`);
  };

  const saleTotal = Math.max(0, Math.round((Number(saleQty) || 0) * (Number(saleRate) || 0)));

  const handleSaleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (saleTotal <= 0) {
      toast.error("संख्या आणि दर भरा");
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
        title: `विक्री: ${saleBuyer.trim() || "ग्राहक"}`,
        detail: `${saleQty} ${saleItem} · +₹${fmtDisplay(saleTotal)}`,
      },
      ...log,
    ]);
    setOpenPractice(null);
    setActiveStepId(6);
    toast.success(`नमुना विक्री नोंदवली · एकूण ₹${fmtDisplay(nextSales)}`);
  };

  const selectedFarmLabel =
    FARM_TYPE_CARDS.find((c) => c.id === selectedFarmType)?.label ?? "मिश्र फार्म";

  const highlightRingClass =
    "ring-4 ring-gold shadow-[0_0_0_6px_rgba(242,196,90,0.42)] animate-pulse relative z-10";

  return (
    <div className="grid gap-6">
      {/* 1. डेमो सुरुवात बॅनर */}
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
          <p data-no-translate className="text-xs font-extrabold text-gold sm:text-sm">
            GAVRAN FARM · मोफत सराव डेमो
          </p>

          <div className="grid gap-2">
            <h1 className="max-w-2xl text-balance font-display text-2xl font-extrabold leading-tight text-pine-foreground sm:text-4xl">
              लॉगिनआधी स्वतः वापरून पाहा
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-pine-foreground/85 sm:text-base">
              बॅच, अंडी, खाद्य आणि विक्रीच्या नमुना नोंदी करून पाहा. लॉगिन नाही, पेमेंट नाही—हा फक्त सुरक्षित सराव
              आहे.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToDemoStart}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gold px-5 py-2.5 text-sm font-extrabold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-[0.98]"
            >
              <span>डेमो सुरू करा ↓</span>
              <ArrowDown className="size-4" />
            </button>

            <UserGuide
              label="वापरण्याची मार्गदर्शिका ↗"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-pine-foreground transition-colors hover:bg-white/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-xs font-bold text-pine-foreground/90 sm:text-sm">
            <span>✓ Google Login नाही</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>✓ नमुना डेटा</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>✓ कोणताही शुल्क नाही</span>
          </div>
        </div>
      </section>

      {/* 2. "तुमचा फार्म कसा दिसेल?" सराव विभाग */}
      <section ref={sandboxRef} id="coach-sandbox" className="grid gap-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-primary sm:text-2xl">
              तुमचा फार्म कसा दिसेल?
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              मोफत सराव डेमो (Interactive Coach) · सराव करून लगेच बदल पहा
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
            <span>↻ पुन्हा सुरुवात</span>
          </Button>
        </div>

        {/* सूचना पट्टी */}
        <div className="rounded-2xl border border-alert-line bg-alert px-4 py-3 text-xs font-semibold text-alert-ink sm:text-sm">
          सर्व आकडे काल्पनिक आहेत. तुमच्या खऱ्या फार्मशी किंवा अकाउंटशी कोणताही संबंध नाही
        </div>

        {/* डेमो कसा वापरायचा? ३ सोप्या गोष्टी */}
        <div className="rounded-3xl border border-card-line bg-card p-4 shadow-card sm:p-5">
          <h3 className="font-display text-base font-extrabold text-primary sm:text-lg">
            डेमो कसा वापरायचा? ३ सोप्या गोष्टी
          </h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-card-line bg-background p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine font-display text-sm font-extrabold text-gold tabular-nums">
                ०१
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">फार्म प्रकार निवडा</div>
                <div className="text-xs text-muted-foreground">अंडी, मांस, हॅचरी किंवा मिश्र</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-card-line bg-background p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine font-display text-sm font-extrabold text-gold tabular-nums">
                ०२
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">नमुना फॉर्म भरा</div>
                <div className="text-xs text-muted-foreground">बॅच, अंडी, खाद्य किंवा विक्री</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-card-line bg-background p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine font-display text-sm font-extrabold text-gold tabular-nums">
                ०३
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">बदललेले आकडे पाहा</div>
                <div className="text-xs text-muted-foreground">डॅशबोर्डवर थेट हिशोब अपडेट</div>
              </div>
            </div>
          </div>
        </div>

        {/* गडद हिरवे कार्ड: "फार्म ट्रॅकर स्वतः शिकून घ्या" + ६ पायऱ्यांचा ट्रॅकर */}
        <div className="rounded-3xl border border-primary-deep bg-pine p-4 text-pine-foreground shadow-card sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-pine-foreground sm:text-xl">
                फार्म ट्रॅकर स्वतः शिकून घ्या
              </h3>
              <p className="text-xs font-semibold text-gold sm:text-sm">तुमचा शिकण्याचा मार्ग</p>
            </div>
            <span className="text-xs font-bold text-pine-foreground/85 tabular-nums">
              {fmtDigit(completedSteps.length)} / {fmtDigit(6)} पूर्ण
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
                      data-no-translate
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
                    <span className="truncate">{step.title}</span>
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

        {/* निवडलेल्या पायरीनुसार पांढरे कार्ड */}
        <div className="rounded-3xl border border-card-line bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-gold-deep tabular-nums sm:text-sm">
              पायरी {fmtDigit(currentStep.id)} / {fmtDigit(6)}
            </span>
            {completedSteps.includes(currentStep.id) ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-tint-green-ink">
                <Check className="size-3.5" />
                सराव पूर्ण
              </span>
            ) : null}
          </div>

          <h4 className="mt-1 font-display text-lg font-extrabold text-primary sm:text-xl">
            {currentStep.title}
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {currentStep.summary}
          </p>

          <div className="mt-4 rounded-2xl border border-card-line bg-background p-3.5">
            <div className="text-xs font-extrabold text-primary sm:text-sm">
              खऱ्या ॲपमध्ये काय तयार ठेवावे?
            </div>
            <ul className="mt-2 grid gap-1.5">
              {currentStep.readyChecklist.map((item) => (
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
              <span>⚡ बटण कुठे आहे?</span>
            </button>

            {currentStep.practiceKind ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setOpenPractice(currentStep.practiceKind!)}
                className="min-h-[42px] whitespace-nowrap rounded-xl px-4 text-xs font-bold sm:text-sm"
              >
                आत्ताच फॉर्म उघडा
              </Button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setActiveStepId(1);
                setHighlightedTarget(null);
                toast.info("पायरी १ पासून पुन्हा शिकूया");
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-card-line bg-background px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-muted sm:text-sm"
            >
              <RotateCcw className="size-3.5" />
              <span>↻ पुन्हा शिकू</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. नमुना डॅशबोर्ड व सराव फॉर्म */}
      <section className="grid gap-4">
        {/* ४ निवड कार्ड्स */}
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
              फार्मचा प्रकार निवडा
            </h3>
            {highlightedTarget === "farm-type" ? (
              <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold text-gold-foreground">
                👇 इथे प्रकार निवडा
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
                  onClick={() => handleSelectFarmType(card.id, card.label)}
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
                  <span className="mt-0.5 text-sm font-extrabold leading-tight">{card.label}</span>
                  <span
                    className={cn(
                      "text-[11px] leading-snug",
                      active ? "text-pine-foreground/80" : "text-muted-foreground",
                    )}
                  >
                    {card.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* तुमचा नमुना डॅशबोर्ड */}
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
                तुमचा नमुना डॅशबोर्ड
              </h3>
              <p className="text-xs text-muted-foreground">
                निवडलेला प्रकार: {selectedFarmLabel} · खालचे सराव फॉर्म भरल्यावर आकडे लगेच बदलतात
              </p>
            </div>
            {highlightedTarget === "dashboard" ? (
              <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold text-gold-foreground">
                👇 थेट बदललेले आकडे पहा
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-card-line bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground sm:text-sm">
                  एकूण पक्षी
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
                  आजची अंडी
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
                  खाद्य साठा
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
                  विक्री नोंद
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
                तुमच्या आत्ताच्या नमुना नोंदी (फक्त सरावासाठी)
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

        {/* आता स्वतः नोंद करून पाहा (०/४ पूर्ण) */}
        <div className="rounded-3xl border border-card-line bg-card p-4 shadow-card sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-primary">
                आता स्वतः नोंद करून पाहा ({fmtDigit(completedPractice.length)}/{fmtDigit(4)} पूर्ण)
              </h3>
              <p className="text-xs text-muted-foreground">
                कोणत्याही बटनावर क्लिक करा, नमुना फॉर्म भरा आणि वरील डॅशबोर्डवर बदल पहा (खऱ्या खात्यात सेव्ह
                होणार नाही).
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
                    नवीन बॅच तयार करा
                  </span>
                  <span className="block text-[11px] text-muted-foreground">पक्षी संख्या वाढते</span>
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
                    आजचे उत्पादन नोंदवा
                  </span>
                  <span className="block text-[11px] text-muted-foreground">आजची अंडी अपडेट</span>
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
                    खाद्य वापर नोंदवा
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    खाद्य साठा वजा होतो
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
                    विक्रीची नोंद करा
                  </span>
                  <span className="block text-[11px] text-muted-foreground">विक्री रक्कम वाढते</span>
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
                ? "शाब्बास! सर्व ४ नमुना नोंदी पूर्ण झाल्या. खरा फार्म सुरू करण्यासाठी मोफत खाते उघडा."
                : "सराव पूर्ण झाल्यावर तुम्ही Google लॉगिनने तुमचा खरा फार्म डेटा सुरक्षित ठेऊ शकता."}
            </p>
            <Button asChild size="sm" variant="gold" className="shrink-0 font-extrabold">
              <Link to="/auth">खरा फार्म सुरू करा (लॉगिन)</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Practice Modal Forms (Never persist to real farm store) */}
      <Dialog open={openPractice !== null} onOpenChange={(o) => !o && setOpenPractice(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {openPractice === "batch"
                ? "नमुना बॅच जोडा"
                : openPractice === "eggs"
                  ? "नमुना अंडी उत्पादन नोंदवा"
                  : openPractice === "feed"
                    ? "नमुना खाद्य वापर नोंदवा"
                    : "नमुना विक्री नोंदवा"}
            </DialogTitle>
            <DialogDescription>
              हा फक्त सराव फॉर्म आहे — खऱ्या खात्यात किंवा डेटाबेसमध्ये सेव्ह होणार नाही.
            </DialogDescription>
          </DialogHeader>

          {openPractice === "batch" ? (
            <form onSubmit={handleBatchSubmit} className="grid gap-3">
              <label className="grid gap-1">
                <span className="text-xs font-bold text-foreground">बॅचचे नाव</span>
                <input
                  className="field"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  required
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">जात</span>
                  <select
                    className="field"
                    value={batchBreed}
                    onChange={(e) => setBatchBreed(e.target.value)}
                  >
                    {SAMPLE_BREEDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">पक्षी संख्या</span>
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
                नोंदीनंतर एकूण पक्षी: {fmtDisplay(metrics.birds + Math.max(0, Number(batchBirds) || 0))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  रद्द करा
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  नमुना जतन करा
                </Button>
              </div>
            </form>
          ) : null}

          {openPractice === "eggs" ? (
            <form onSubmit={handleEggsSubmit} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">आजची अंडी</span>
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
                  <span className="text-xs font-bold text-foreground">फुटलेली अंडी</span>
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
                नोंदीनंतर आजची अंडी:{" "}
                {fmtDisplay(metrics.eggs + Math.max(0, Number(eggsCollected) || 0))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  रद्द करा
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  नमुना जतन करा
                </Button>
              </div>
            </form>
          ) : null}

          {openPractice === "feed" ? (
            <form onSubmit={handleFeedSubmit} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">खाद्य प्रकार</span>
                  <select
                    className="field"
                    value={feedName}
                    onChange={(e) => setFeedName(e.target.value)}
                  >
                    <option value="लेयर मॅश">लेयर मॅश</option>
                    <option value="स्टार्टर">स्टार्टर</option>
                    <option value="ग्रोअर">ग्रोअर</option>
                    <option value="घरगुती मिश्रण">घरगुती मिश्रण</option>
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">वापरलेले खाद्य (kg)</span>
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
                नोंदीनंतर शिल्लक खाद्य:{" "}
                {fmtDisplay(Math.max(0, metrics.feedKg - Math.max(0, Number(feedUsed) || 0)))} kg
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  रद्द करा
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  नमुना जतन करा
                </Button>
              </div>
            </form>
          ) : null}

          {openPractice === "sale" ? (
            <form onSubmit={handleSaleSubmit} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">विक्री प्रकार</span>
                  <select
                    className="field"
                    value={saleItem}
                    onChange={(e) => setSaleItem(e.target.value as "अंडी" | "पक्षी")}
                  >
                    <option value="अंडी">अंडी</option>
                    <option value="पक्षी">पक्षी</option>
                  </select>
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">ग्राहक नाव</span>
                  <input
                    className="field"
                    value={saleBuyer}
                    onChange={(e) => setSaleBuyer(e.target.value)}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-foreground">संख्या</span>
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
                  <span className="text-xs font-bold text-foreground">दर (₹)</span>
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
                नमुना बिल: ₹{fmtDisplay(saleTotal)} · एकूण विक्री होईल: ₹
                {fmtDisplay(metrics.salesRs + saleTotal)}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpenPractice(null)}>
                  रद्द करा
                </Button>
                <Button
                  type="submit"
                  className="bg-pine text-pine-foreground hover:bg-primary-deep"
                >
                  नमुना जतन करा
                </Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
