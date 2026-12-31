import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Egg,
  FileSpreadsheet,
  FlaskConical,
  HelpCircle,
  Layers,
  LogIn,
  Play,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Wallet,
  Wheat,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  GUIDE_DAY_FLOW,
  GUIDE_FAQS,
  GUIDE_LESSONS,
  type GuideIconName,
  type GuideLesson,
} from "@/lib/guide-content";
import { buildPageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const PROGRESS_STORAGE_KEY = "gavranfarm:guide-progress-v1";

export const Route = createFileRoute("/guide")({
  head: () =>
    buildPageHead({
      title: "वापरकर्ता मार्गदर्शिका | GavRan Farm मराठी प्रशिक्षण",
      description:
        "GavRan Farm ॲप वापरण्याचे 11 सोपे मराठी धडे — लॉगिन, फार्म सेटिंग्ज, बॅच, अंडी, खाद्य व लसीकरण, हॅचरी, विक्री उधारी, हिशोब, मासिक अहवाल आणि डेटा बॅकअप.",
      path: "/guide",
    }),
  component: GuidePage,
});

function LessonIcon({ name, className }: { name: GuideIconName; className?: string }) {
  switch (name) {
    case "login":
      return <LogIn className={className} />;
    case "settings":
      return <Settings className={className} />;
    case "batches":
      return <Layers className={className} />;
    case "eggs":
      return <Egg className={className} />;
    case "feed":
      return <Wheat className={className} />;
    case "scale":
      return <Scale className={className} />;
    case "hatchery":
      return <FlaskConical className={className} />;
    case "sales":
      return <ShoppingCart className={className} />;
    case "accounts":
      return <Wallet className={className} />;
    case "reports":
      return <FileSpreadsheet className={className} />;
    case "backup":
      return <ShieldCheck className={className} />;
  }
}

function loadCompletedSteps(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function GuidePage() {
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string>(GUIDE_LESSONS[0].id);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const lessonTopRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCompleted(loadCompletedSteps());
  }, []);

  const toggleStep = (lessonId: string, stepIndex: number) => {
    const key = `${lessonId}:${stepIndex}`;
    setCompleted((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in restricted browsing modes
      }
      return next;
    });
  };

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GUIDE_LESSONS;
    return GUIDE_LESSONS.filter((lesson) => {
      const hay = [
        lesson.number,
        lesson.shortTitle,
        lesson.title,
        lesson.wherePath,
        lesson.intro,
        ...lesson.steps,
        ...lesson.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [search]);

  const activeLesson: GuideLesson = useMemo(() => {
    const inFiltered = filteredLessons.find((l) => l.id === activeId);
    if (inFiltered) return inFiltered;
    return filteredLessons[0] ?? GUIDE_LESSONS[0];
  }, [activeId, filteredLessons]);

  const activeIndex = GUIDE_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = activeIndex > 0 ? GUIDE_LESSONS[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < GUIDE_LESSONS.length - 1 ? GUIDE_LESSONS[activeIndex + 1] : null;

  const isLessonDone = (lessonId: string) =>
    [0, 1, 2].every((idx) => Boolean(completed[`${lessonId}:${idx}`]));

  const completedLessonsCount = GUIDE_LESSONS.filter((l) => isLessonDone(l.id)).length;
  const progressPercent = Math.round((completedLessonsCount / GUIDE_LESSONS.length) * 100);

  const selectLesson = (id: string, scrollIntoView = false) => {
    setActiveId(id);
    if (scrollIntoView) {
      requestAnimationFrame(() => {
        lessonTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const jumpToLesson = (id: string) => {
    setSearch("");
    selectLesson(id, true);
  };

  return (
    <div data-no-translate className="grid gap-5 text-[#14231F]">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-3xl bg-[#1B4332] px-5 py-6 text-[#FDFBF7] sm:px-7 sm:py-8">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="grid gap-4">
            <p className="text-xs font-semibold text-[#F6C76A]">
              GavRan Farm · सोपी मराठी प्रशिक्षण मार्गदर्शिका
            </p>
            <h1 className="max-w-xl font-display text-2xl font-extrabold leading-tight text-white [text-wrap:balance] sm:text-3xl lg:text-4xl">
              फार्म ट्रॅकर <span className="text-[#F6C76A]">सुरुवातीपासून</span> शिका.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#E7F0EA] sm:text-[15px]">
              लॉगिन व PRO प्लॅनपासून ते बॅच, रोजची अंडी, खाद्य व लसीकरण, हॅचरी, उधारी हिशोब, मासिक
              अहवाल आणि बॅकअपपर्यंत प्रत्येक पायरी उदाहरणासह येथे सोप्या मराठीत दिली आहे.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => jumpToLesson(activeLesson.id)}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-bold text-white transition-transform hover:brightness-105 active:scale-[0.98]"
              >
                <BookOpen className="size-4 shrink-0" />
                <span>अभ्यास सुरू करा</span>
              </button>
              <Link
                to="/demo"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Play className="size-4 shrink-0" />
                <span>मोफत सराव डेमो</span>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[#CFE1D6]">
              <span>11 व्यावहारिक धडे</span>
              <span aria-hidden="true">·</span>
              <span>प्रत्यक्ष उदाहरणे</span>
              <span aria-hidden="true">·</span>
              <span>थेट ॲप लिंक्स</span>
            </div>
          </div>

          {/* Learning Progress Card inside Hero */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F6C76A]">तुमची प्रगती</span>
              <span className="font-display text-sm font-bold text-white tabular-nums">
                {completedLessonsCount} / {GUIDE_LESSONS.length}
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#D97706] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#E7F0EA]">
              प्रत्येक धड्यातील 3 स्टेप्सवर टिक करा. तुमची प्रगती या फोनमध्ये आपोआप जतन राहते.
            </p>
            <div className="mt-3 border-t border-white/15 pt-3 text-xs font-semibold text-white tabular-nums">
              {completedLessonsCount === GUIDE_LESSONS.length
                ? "अभिनंदन! सर्व धडे पूर्ण झाले."
                : `${progressPercent}% प्रशिक्षण पूर्ण`}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Quick Start Cards */}
      <section className="grid gap-3 md:grid-cols-3">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E7DFCE] bg-white p-4">
          <div className="grid gap-1.5">
            <span className="text-xs font-bold text-[#D97706] tabular-nums">01 · नवीन वापरकर्ता</span>
            <h2 className="font-display text-lg font-extrabold text-[#1B4332]">
              पहिल्यांदाच वापरताय?
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5B53]">
              लॉगिन → फार्म सेटिंग्ज → पहिली बॅच या क्रमाने सुरुवात करा.
            </p>
          </div>
          <button
            type="button"
            onClick={() => jumpToLesson("login-pro")}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FDF3E3] px-4 py-2 text-sm font-bold text-[#9A4E04] transition-colors hover:bg-[#FBE6C4]"
          >
            <span>पहिल्या धड्यावर जा</span>
            <ArrowRight className="size-4" />
          </button>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[#1B4332] p-4 text-white">
          <div className="grid gap-1.5">
            <span className="text-xs font-bold text-[#F6C76A] tabular-nums">02 · सुरक्षित सराव</span>
            <h2 className="font-display text-lg font-extrabold text-white">आधी सराव करा</h2>
            <p className="text-sm leading-relaxed text-[#DCE8E0]">
              खरा डेटा न बिघडवता नमुना फॉर्ममध्ये अंडी, विक्री व खर्च भरून पहा.
            </p>
          </div>
          <Link
            to="/demo"
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2 text-sm font-bold text-white transition-transform hover:brightness-105"
          >
            <Sparkles className="size-4" />
            <span>डेमो उघडा</span>
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E7DFCE] bg-white p-4">
          <div className="grid gap-1.5">
            <span className="text-xs font-bold text-[#D97706] tabular-nums">03 · डेटा सुरक्षा</span>
            <h2 className="font-display text-lg font-extrabold text-[#1B4332]">
              आधीपासून ग्राहक आहात?
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5B53]">
              जुन्या डेटाचा बॅकअप, Restore आणि चुकीची नोंद सुधारण्याची माहिती पहा.
            </p>
          </div>
          <button
            type="button"
            onClick={() => jumpToLesson("backup-restore")}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D7CEBA] bg-[#FDFBF7] px-4 py-2 text-sm font-bold text-[#1B4332] transition-colors hover:bg-[#F3EDE0]"
          >
            <span>बॅकअप मदत पहा</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </section>

      {/* Search + Horizontally Scrollable Lesson Pills (Mobile-First) */}
      <section ref={lessonTopRef} className="grid scroll-mt-20 gap-4">
        <div className="grid gap-3 rounded-2xl border border-[#E7DFCE] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#1B4332]">
                पूर्ण अभ्यासक्रम
              </h2>
              <p className="text-xs text-[#54645B]">
                विषय शोधा किंवा खालील यादीतून धडा निवडा.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#64746B] tabular-nums">
              {filteredLessons.length} पैकी धडा {activeLesson.number}
            </span>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#6B7A72]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="विषय शोधा (उदा. अंडी, लस, उधारी, हॅचरी, बॅकअप...)"
              aria-label="मार्गदर्शिकेत विषय शोधा"
              className="h-11 w-full rounded-xl border border-[#D7CEBA] bg-[#FDFBF7] pl-10 pr-10 text-sm text-[#14231F] placeholder:text-[#75837B] focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="शोध साफ करा"
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-[#54645B] hover:bg-[#EFE9DB]"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          {/* Horizontally Scrollable Topic Tabs on Mobile/Tablet */}
          {filteredLessons.length > 0 ? (
            <div
              ref={tabsRef}
              role="tablist"
              aria-label="प्रशिक्षण धडे"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]"
            >
              {filteredLessons.map((lesson) => {
                const isActive = lesson.id === activeLesson.id;
                const done = isLessonDone(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectLesson(lesson.id)}
                    className={cn(
                      "inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
                      isActive
                        ? "border-[#1B4332] bg-[#1B4332] text-white"
                        : "border-[#E3DAC6] bg-[#FDFBF7] text-[#1B4332] hover:bg-[#F3EDE0]",
                    )}
                  >
                    <LessonIcon
                      name={lesson.icon}
                      className={cn("size-4 shrink-0", isActive ? "text-[#F6C76A]" : "text-[#D97706]")}
                    />
                    <span className="tabular-nums">{lesson.number}.</span>
                    <span>{lesson.shortTitle}</span>
                    {done ? (
                      <CheckCircle2
                        className={cn(
                          "size-3.5 shrink-0",
                          isActive ? "text-[#8CE0B5]" : "text-[#167A4B]",
                        )}
                        aria-label="पूर्ण"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[#E7DFCE] bg-[#FDFBF7] px-4 py-5 text-center text-sm text-[#54645B]">
              “{search}” साठी कोणताही धडा सापडला नाही. कृपया दुसरा शब्द शोधा.
            </div>
          )}
        </div>

        {/* Main Active Lesson View + Desktop Sidebar Index */}
        {filteredLessons.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
            {/* Desktop Lesson Navigation List */}
            <nav
              aria-label="सर्व धडे"
              className="hidden gap-1.5 rounded-2xl border border-[#E7DFCE] bg-white p-2.5 lg:sticky lg:top-20 lg:grid"
            >
              {filteredLessons.map((lesson) => {
                const isActive = lesson.id === activeLesson.id;
                const done = isLessonDone(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => selectLesson(lesson.id, true)}
                    className={cn(
                      "flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                      isActive
                        ? "bg-[#1B4332] font-bold text-white"
                        : "font-medium text-[#22342C] hover:bg-[#F6F1E6]",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <LessonIcon
                        name={lesson.icon}
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-[#F6C76A]" : "text-[#D97706]",
                        )}
                      />
                      <span className="truncate">
                        <span className="mr-1 tabular-nums">{lesson.number}.</span>
                        {lesson.shortTitle}
                      </span>
                    </span>
                    {done ? (
                      <CheckCircle2
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-[#8CE0B5]" : "text-[#167A4B]",
                        )}
                        aria-label="पूर्ण"
                      />
                    ) : null}
                  </button>
                );
              })}
            </nav>

            {/* Active Lesson Content Card */}
            <article className="grid gap-5 rounded-3xl border border-[#E7DFCE] bg-white p-5 sm:p-6">
              {/* Lesson Header */}
              <div className="grid gap-2 border-b border-[#EFE8D9] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9A4E04]">
                  <span className="tabular-nums">
                    धडा {activeLesson.number} / {GUIDE_LESSONS.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>स्टेप-बाय-स्टेप प्रशिक्षण</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#EEF4F0] text-[#1B4332]">
                    <LessonIcon name={activeLesson.icon} className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold leading-snug text-[#1B4332] sm:text-2xl">
                      {activeLesson.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#42524A]">
                      {activeLesson.intro}
                    </p>
                  </div>
                </div>
              </div>

              {/* 1. कुठे जायचे? */}
              <div className="rounded-2xl bg-[#1B4332] p-4 text-white">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F6C76A]">
                  <Compass className="size-4 shrink-0" />
                  <span>कुठे जायचे?</span>
                </div>
                <p className="mt-1.5 font-display text-base font-bold text-white sm:text-lg">
                  {activeLesson.wherePath}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#DCE8E0]">
                  {activeLesson.whereNote}
                </p>
              </div>

              {/* 2. सोप्या ३ स्टेप्स */}
              <div className="grid gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-base font-extrabold text-[#1B4332]">
                    सोप्या ३ स्टेप्स
                  </h4>
                  <span className="text-xs font-semibold text-[#5E6E66]">
                    पूर्ण झाल्यावर टिक करा
                  </span>
                </div>
                <ol className="grid gap-2.5">
                  {activeLesson.steps.map((step, idx) => {
                    const checked = Boolean(completed[`${activeLesson.id}:${idx}`]);
                    return (
                      <li key={`${activeLesson.id}-step-${idx}`}>
                        <button
                          type="button"
                          onClick={() => toggleStep(activeLesson.id, idx)}
                          aria-pressed={checked}
                          className={cn(
                            "flex min-h-[52px] w-full cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors",
                            checked
                              ? "border-[#B8DEC6] bg-[#EEF7F1]"
                              : "border-[#E7DFCE] bg-[#FDFBF7] hover:bg-[#F5EFE2]",
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold tabular-nums transition-colors",
                              checked
                                ? "border-[#167A4B] bg-[#167A4B] text-white"
                                : "border-[#1B4332]/30 bg-white text-[#1B4332]",
                            )}
                          >
                            {checked ? <Check className="size-3.5" /> : idx + 1}
                          </span>
                          <span
                            className={cn(
                              "text-sm leading-relaxed",
                              checked ? "font-semibold text-[#184F35]" : "text-[#22342C]",
                            )}
                          >
                            {step}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* 3. Side-by-side comparison cards: भरलेले उदाहरण vs ही चूक टाळा */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Green Example Box */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#BFE0CA] bg-[#EEF7F1] p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#165C39]">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>भरलेले उदाहरण</span>
                  </div>
                  <p className="text-xs font-semibold text-[#2E6247]">
                    {activeLesson.exampleTitle}
                  </p>
                  <dl className="grid gap-2">
                    {activeLesson.exampleRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-3 border-b border-[#CBE6D4] pb-1.5 text-sm last:border-b-0 last:pb-0"
                      >
                        <dt className="text-[#355A47]">{row.label}</dt>
                        <dd className="text-right font-bold text-[#143D29] tabular-nums">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-auto rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold leading-relaxed text-[#165C39]">
                    परिणाम: {activeLesson.exampleResult}
                  </p>
                </div>

                {/* Soft Red/Amber Mistake Box */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#F0C9B5] bg-[#FDF3EC] p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#9A3412]">
                    <AlertTriangle className="size-4 shrink-0" />
                    <span>ही चूक टाळा</span>
                  </div>
                  <p className="text-xs font-semibold text-[#A44A18]">
                    {activeLesson.mistakeTitle}
                  </p>
                  <ul className="grid gap-2 text-sm leading-relaxed text-[#6E2D14]">
                    {activeLesson.mistakePoints.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-[#D97706]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 4. CTA + Prev/Next */}
              <div className="flex flex-col gap-3 border-t border-[#EFE8D9] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to={activeLesson.ctaTo}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-bold text-white transition-transform hover:brightness-105 active:scale-[0.98]"
                >
                  <span>{activeLesson.ctaLabel}</span>
                </Link>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && selectLesson(prevLesson.id, true)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#D7CEBA] bg-[#FDFBF7] px-3.5 py-2 text-xs font-bold text-[#1B4332] transition-colors hover:bg-[#F3EDE0] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span>मागील</span>
                  </button>
                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && selectLesson(nextLesson.id, true)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#1B4332] bg-[#1B4332] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#235641] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>पुढील धडा</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        ) : null}
      </section>

      {/* 5. एक दिवस: सर्व नोंदी कशा जोडतात? */}
      <section className="grid gap-4 rounded-3xl border border-[#E7DFCE] bg-white p-5 sm:p-6">
        <div className="grid gap-1">
          <span className="text-xs font-bold text-[#D97706]">दैनिक नोंदींचा संबंध</span>
          <h2 className="font-display text-xl font-extrabold text-[#1B4332] sm:text-2xl">
            एक दिवस: सर्व नोंदी कशा जोडतात?
          </h2>
          <p className="text-sm text-[#54645B]">
            एकाच दिवसात केलेल्या छोट्या नोंदींमधून तुमचा खाद्य साठा, उधारी आणि महिन्याचा नफा कसा
            आपोआप तयार होतो ते पहा.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDE_DAY_FLOW.map((item, idx) => (
            <Link
              key={item.time}
              to={item.to}
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#E7DFCE] bg-[#FDFBF7] p-4 transition-colors hover:border-[#1B4332]/40 hover:bg-[#F5EFE2]"
            >
              <div className="grid gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#D97706] tabular-nums">
                    0{idx + 1} · {item.time}
                  </span>
                  <ArrowRight className="size-3.5 text-[#1B4332] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <h3 className="font-display text-base font-extrabold text-[#1B4332]">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#42524A]">{item.action}</p>
              </div>
              <p className="border-t border-[#E6DEC9] pt-2 text-[11px] font-bold text-[#1B4332]">
                {item.connectsTo}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Clean FAQ Accordion */}
      <section className="grid gap-3 rounded-3xl border border-[#E7DFCE] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FDF3E3] text-[#D97706]">
            <HelpCircle className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#1B4332]">नेहमीचे प्रश्न (FAQ)</h2>
            <p className="text-xs text-[#54645B]">वापरताना येणाऱ्या सामान्य शंकांची सोपी उत्तरे</p>
          </div>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {GUIDE_FAQS.map((item, idx) => (
            <AccordionItem
              key={item.q}
              value={`faq-${idx}`}
              className="border-[#E7DFCE] last:border-b-0"
            >
              <AccordionTrigger className="py-3.5 text-left text-sm font-bold text-[#1B4332] hover:no-underline sm:text-[15px]">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-[#42524A]">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
