import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeftRight,
  Bird,
  Building2,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  Crown,
  Egg,
  FlaskConical,
  HandCoins,
  Lock,
  Pencil,
  Plus,
  Receipt,
  ShoppingCart,
  Sparkles,
  Stethoscope,
  Trash2,
  TrendingUp,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { EggChart } from "@/components/farm/egg-chart";
import { FarmProfileCard } from "@/components/farm/farm-profile-card";
import { useForms } from "@/components/farm/forms-context";
import { PwaInstallButton } from "@/components/farm/pwa-install";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { EmptyNote, Panel, SectionHeader, VetDisclaimer } from "@/components/farm/ui-bits";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  accountingSummary,
  availableBalance,
  eggPeriodSummary,
  eggStock,
  feedStock,
  hatchTotals,
  meatDashboardStats,
  pendingCredit,
  pendingPayable,
  pendingTasks,
  periodStats,
  type PeriodSpan,
} from "@/lib/farm/calc";
import { addDays, formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, setDemoMode, useDemoMode, useFarm, useFarms } from "@/lib/farm/store";
import { displayFarmType, FARM_TYPE_OPTIONS } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { FREE_PLAN } from "@/lib/plans";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    buildPageHead({
      title: "GavRan Farm | पिल्ली व उत्पादने, स्मार्ट ट्रॅकर ॲप, PRO प्लॅन्स व ई-बुक",
      description:
        "गावरान फार्म (gavranfarm.in) — अंडी, खाद्य, बॅच, विक्री व उधारी हिशोबासाठी स्मार्ट ट्रॅकर ॲप, निरोगी गावरान पिल्ली, मराठी ई-बुक (₹99) आणि मोफत/PRO प्लॅन्स. Poultry farm tracker app, chicks & Marathi e-book.",
      path: "/",
      keywords:
        "GavRan Farm, गावरान फार्म, स्मार्ट ट्रॅकर ॲप, पिल्ली व उत्पादने, PRO प्लॅन्स, ई-बुक, poultry farm app Marathi",
    }),
  component: Home,
});

const SPAN_OPTIONS: { id: PeriodSpan; label: string }[] = [
  { id: "today", label: "आज" },
  { id: "7d", label: "7 दिवस" },
  { id: "month", label: "महिना" },
];

const HOME_TABS = ["अंडी", "मांस", "हॅचरी"] as const;
type HomeTab = (typeof HOME_TABS)[number];

function Home() {
  const [tab, setTab] = useState<HomeTab>("अंडी");
  const [span, setSpan] = useState<PeriodSpan>("today");
  const [switchOpen, setSwitchOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<{
    kind: "task" | "vaccine" | "hatch";
    id: string;
    title: string;
  } | null>(null);

  const d = useFarm();
  const farmsMeta = useFarms();
  const demo = useDemoMode();
  const lang = useLang();
  const today = useToday();
  const { open, openAllEntries } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();

  const stats = today
    ? periodStats(d, today, span)
    : {
        eggs: 0,
        brokenEggs: 0,
        layRate: 0,
        birds: 0,
        layBirds: 0,
        eggsSold: 0,
        salesTotal: 0,
        expensesTotal: 0,
        profit: 0,
      };

  const stockEggs = eggStock(d);
  const feed = feedStock(d);
  const hatch = hatchTotals(d);
  const meat = meatDashboardStats(d);
  const tasks = today ? pendingTasks(d, today, 7) : [];
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";
  const chart7 = today ? eggPeriodSummary(d, today, 7) : null;
  const lowFeed = d.feedPurchases.length > 0 && feed < 50;

  const receivable = pendingCredit(d);
  const payable = pendingPayable(d);
  const bal = availableBalance(d);
  const overallAcc = accountingSummary(d);
  const spanLabel = span === "today" ? "आज" : span === "7d" ? "7 दिवस" : "महिना";
  const farmTypeLabel = displayFarmType(d.settings.farmType);
  const rawFarmName = d.settings.farmName?.trim() || "";
  const isDefaultFarmName = !rawFarmName || rawFarmName === "माझा पोल्ट्री फार्म";
  const farmDisplayName = isDefaultFarmName ? "माझा पोल्ट्री फार्म" : rawFarmName;

  return (
    <div className="grid gap-5">
      {/* Main Hero Deep Teal-Forest Dashboard Card */}
      <section className="relative overflow-hidden rounded-3xl border border-hero-deep bg-hero p-4 text-hero-foreground shadow-card animate-rise sm:p-6">
        <img
          src={hensBannerImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full scale-105 object-cover object-center opacity-30 blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-banner-fade"
        />

        <div className="relative z-10 grid gap-4">
          {/* Date & Farm Greeting */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-pine-foreground/80">
                {today ? formatDate(today) : ""}
              </div>
              <h1 className="mt-0.5 font-display text-xl font-extrabold leading-tight text-pine-foreground sm:text-2xl">
                नमस्कार,{" "}
                {isDefaultFarmName ? (
                  <span>{farmDisplayName}</span>
                ) : (
                  <span data-no-translate>{farmDisplayName}</span>
                )}
              </h1>
            </div>
            {!unlocked ? (
              <Link
                to="/plans"
                className="inline-flex flex-col items-end rounded-xl border border-gold/50 bg-gold/15 px-2.5 py-1 text-right text-gold transition-colors hover:bg-gold/25"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-bold">
                  <span>{FREE_PLAN.name} (₹{FREE_PLAN.price})</span>
                  <Crown className="size-3.5" />
                </span>
                <span className="text-[10px] font-medium text-pine-foreground/85">
                  {FREE_PLAN.subtitle}
                </span>
              </Link>
            ) : null}
          </div>

          {/* Farm Type Switcher + Timeframe Pill Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSwitchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-pine-foreground backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <span>{farmTypeLabel}</span>
              <span className="text-gold">· बदला</span>
            </button>

            <div
              role="group"
              aria-label="कालावधी निवडा"
              className="inline-flex rounded-full border border-white/15 bg-hero-deep/80 p-0.5 text-xs font-bold"
            >
              {SPAN_OPTIONS.map((opt) => {
                const lockedSpan = !unlocked && opt.id === "month";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={span === opt.id}
                    onClick={() => {
                      if (lockedSpan) {
                        openUpgradePrompt("monthSpan");
                        return;
                      }
                      setSpan(opt.id);
                    }}
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 transition-colors ${
                      span === opt.id
                        ? "bg-gold text-gold-foreground"
                        : "text-pine-foreground/80 hover:text-pine-foreground"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {lockedSpan ? <Lock className="size-3 text-gold" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Division Tabs: अंडी | मांस | हॅचरी */}
          <div
            role="tablist"
            aria-label="फार्म विभाग"
            className="grid grid-cols-3 gap-1.5 rounded-2xl bg-hero-deep/80 p-1"
          >
            {HOME_TABS.map((item) => {
              const lockedTab = !unlocked && (item === "मांस" || item === "हॅचरी");
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  onClick={() => {
                    if (lockedTab) {
                      openUpgradePrompt(item === "मांस" ? "meatTab" : "hatchTab");
                      return;
                    }
                    setTab(item);
                  }}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-extrabold transition-colors ${
                    tab === item
                      ? "bg-gold text-gold-foreground shadow-sm"
                      : "text-pine-foreground/80 hover:text-pine-foreground"
                  }`}
                >
                  <span>{item}</span>
                  {lockedTab ? <Lock className="size-3.5 text-gold" /> : null}
                </button>
              );
            })}
          </div>

          {/* Hero Big Golden & White Metrics */}
          {tab === "अंडी" ? (
            <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">
                  {span === "today" ? "आजची अंडी" : span === "7d" ? "7 दिवसांची अंडी" : "महिन्याची अंडी"}
                </div>
                <div className="mt-1 font-display text-3xl font-extrabold leading-none text-gold tabular-nums">
                  {fmtNum(stats.eggs)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">उत्पादन दर</div>
                <div className="mt-1 font-display text-2xl font-extrabold leading-none text-pine-foreground tabular-nums sm:text-3xl">
                  {stats.layRate}%
                </div>
                <div className="mt-1 text-[11px] font-medium text-gold/90 tabular-nums">
                  · {fmtNum(stats.layBirds)}{" "}
                  {stats.layBirds !== stats.birds ? "अंडी पक्ष्यांमागे" : "पक्ष्यांमागे"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">अंडी शिल्लक</div>
                <div className="mt-1 font-display text-2xl font-extrabold leading-none text-pine-foreground tabular-nums sm:text-3xl">
                  {fmtNum(stockEggs)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">खाद्य शिल्लक</div>
                <div className="mt-1 break-words font-display text-lg font-extrabold leading-tight text-gold tabular-nums sm:text-2xl">
                  {fmtKg(feed, lang)}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "मांस" ? (
            <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">मांस बॅच पक्षी</div>
                <div className="mt-1 font-display text-3xl font-extrabold leading-none text-gold tabular-nums">
                  {fmtNum(meat.birds)}
                </div>
                <div className="mt-1 text-[11px] font-medium text-pine-foreground/75">
                  बॅचेस: {fmtNum(meat.batchCount)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">सरासरी वजन</div>
                <div className="mt-1 font-display text-2xl font-extrabold leading-none text-pine-foreground tabular-nums sm:text-3xl">
                  {meat.avgWeightG > 0 ? `${fmtNum(meat.avgWeightG)} ग्रॅम` : "0 ग्रॅम"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">मृत्यू प्रमाण</div>
                <div
                  className={`mt-1 font-display text-2xl font-extrabold leading-none tabular-nums sm:text-3xl ${
                    meat.mortalityPct > 5 ? "text-amber-300" : "text-pine-foreground"
                  }`}
                >
                  {meat.mortalityPct}%
                </div>
                {meat.mortalityPct > 5 ? (
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
                    <AlertTriangle className="size-3 shrink-0" />
                    जास्त मृत्यूदर
                  </div>
                ) : null}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">खाद्य शिल्लक</div>
                <div className="mt-1 break-words font-display text-lg font-extrabold leading-tight text-gold tabular-nums sm:text-2xl">
                  {fmtKg(feed, lang)}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "हॅचरी" ? (
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">एकूण ठेवलेली अंडी</div>
                <div className="mt-1 font-display text-2xl font-extrabold leading-none text-gold tabular-nums sm:text-3xl">
                  {fmtNum(hatch.eggsSet)}
                </div>
                {hatch.activeEggs > 0 ? (
                  <div className="mt-1 text-[11px] font-medium text-pine-foreground/80">
                    सध्या उबवणीत: {fmtNum(hatch.activeEggs)}
                  </div>
                ) : null}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">उबवणी दर</div>
                <div className="mt-1 font-display text-2xl font-extrabold leading-none text-pine-foreground tabular-nums sm:text-3xl">
                  {hatch.eggsSet ? Math.round((hatch.hatched / hatch.eggsSet) * 100) : 0}%
                </div>
                <div className="mt-1 text-[11px] font-medium text-gold/90">
                  बॅच: {fmtNum(d.hatches.length)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                <div className="text-xs font-semibold text-pine-foreground/75">निघालेली पिल्ले</div>
                <div className="mt-1 font-display text-2xl font-extrabold leading-none text-gold tabular-nums sm:text-3xl">
                  {fmtNum(hatch.hatched)}
                </div>
                <Link
                  to="/lab"
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-pine-foreground/90 underline"
                >
                  <FlaskConical className="size-3" />
                  नोंदी पहा
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Compact Demo Mode Toggle Strip */}
      <div className="grid gap-2">
        <PwaInstallButton />
        <button
          type="button"
          aria-pressed={demo}
          onClick={() => setDemoMode(!demo)}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left text-sm font-bold shadow-card transition-colors ${
            demo
              ? "border-gold bg-pine text-pine-foreground"
              : "border-card-line bg-card text-primary"
          }`}
        >
          <span className="flex items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-gold-deep" />
            नमुना डेटा (तात्पुरता सराव)
          </span>
          <span
            className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
              demo ? "bg-gold text-gold-foreground" : "bg-secondary text-primary"
            }`}
          >
            {demo ? "चालू" : "बंद"}
          </span>
        </button>

        {demo ? (
          <div className="rounded-xl border border-gold/40 bg-tint-amber px-3.5 py-2 text-xs font-semibold text-tint-amber-ink">
            नमुना डेटा चालू · {fmtNum(stats.birds)} पक्षी · {fmtNum(stats.eggs)} अंडी ·{" "}
            {fmtRupee(stats.salesTotal)} विक्री · {fmtRupee(stats.expensesTotal)} खर्च ·{" "}
            {fmtRupee(stats.profit)} नफा
          </div>
        ) : null}

        <Link
          to="/demo"
          className="flex items-center justify-between gap-3 rounded-2xl border border-gold/50 bg-tint-amber/45 px-4 py-2.5 text-xs font-extrabold text-primary transition-colors hover:bg-tint-amber/75 sm:text-sm"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-gold-deep" />
            मार्गदर्शक डेमो — 6 पायऱ्यांत ॲप वापरायला शिका
          </span>
          <ChevronRight className="size-4 shrink-0" />
        </Link>
      </div>

      {/* Farm Profile & Opening Balance Card */}
      <FarmProfileCard />

      {/* One-Click Entry: 8 Quick Action Cards */}
      <Panel>
        <SectionHeader
          title="एका क्लिकमध्ये नोंद"
          right={
            <button
              type="button"
              onClick={openAllEntries}
              className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
            >
              सर्व नोंदी <ChevronRight className="size-3.5" />
            </button>
          }
        />
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => open("daily")}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-amber/40 active:scale-[0.98]"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Egg className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              रोजची नोंद
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("eggsFeed")}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-sky/40 active:scale-[0.98]"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-tint-sky text-tint-sky-ink">
              <Wheat className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              अंडी / खाद्य
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("sale")}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-green/40 active:scale-[0.98]"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <ShoppingCart className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              विक्री
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("expense")}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-rose/40 active:scale-[0.98]"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-tint-rose text-tint-rose-ink">
              <Receipt className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              खर्च
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("batch")}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-green/40 active:scale-[0.98]"
          >
            {!unlocked ? (
              <Lock
                aria-label="PRO सुविधा"
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <Bird className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              पक्षी
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("vaccine")}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-rose/40 active:scale-[0.98]"
          >
            {!unlocked ? (
              <Lock
                aria-label="PRO सुविधा"
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-rose text-tint-rose-ink">
              <Stethoscope className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              आरोग्य / लस
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("payment")}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-lilac/40 active:scale-[0.98]"
          >
            {!unlocked ? (
              <Lock
                aria-label="PRO सुविधा"
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-lilac text-tint-lilac-ink">
              <HandCoins className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              उधारी वसुली
            </span>
          </button>

          <button
            type="button"
            onClick={() => open("transfer")}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-colors hover:bg-tint-sky/40 active:scale-[0.98]"
          >
            {!unlocked ? (
              <Lock
                aria-label="PRO सुविधा"
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-sky text-tint-sky-ink">
              <ArrowLeftRight className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              रोख / बँक
            </span>
          </button>
        </div>
      </Panel>

      {/* Today's Tasks */}
      <Panel>
        <SectionHeader
          title="आजची कामे"
          sub="प्रत्येक कामापुढे पूर्ण किंवा पुढे ढकला निवडा"
          right={
            <div className="flex items-center gap-2">
              <Button size="sm" variant="soft" onClick={() => open("task")}>
                <Plus />
                काम जोडा
              </Button>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
              >
                सर्व पहा <ChevronRight className="size-3.5" />
              </Link>
            </div>
          }
        />

        {lowFeed ? (
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-tint-rose p-3 text-sm text-tint-rose-ink">
            <AlertTriangle className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">खाद्य फक्त {fmtKg(feed, lang)} शिल्लक आहे.</span>
            <button type="button" className="font-bold underline" onClick={() => open("feed")}>
              खाद्य खरेदी
            </button>
          </div>
        ) : null}

        {tasks.length === 0 ? (
          <EmptyNote>आज कोणतेही बाकी काम नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {tasks.map((item) => {
              const isOverdue = today ? item.dueDate < today : false;
              const nextDate = addDays(
                item.dueDate < (today || item.dueDate) ? today || item.dueDate : item.dueDate,
                1,
              );
              return (
                <li
                  key={`${item.kind}-${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {item.title}
                      </span>
                      {item.kind === "vaccine" ? (
                        <span className="rounded-md bg-tint-amber px-1.5 py-0.5 text-[11px] font-bold text-tint-amber-ink">
                          लसीकरण{batchName(item.batchId) ? ` · ${batchName(item.batchId)}` : ""}
                        </span>
                      ) : item.kind === "hatch" ? (
                        <span className="rounded-md bg-tint-sky px-1.5 py-0.5 text-[11px] font-bold text-tint-sky-ink">
                          हॅचरी
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarClock className="size-3.5 shrink-0" />
                      <span>{formatDate(item.dueDate)}</span>
                      {isOverdue ? (
                        <span className="font-semibold text-destructive">· उशीर</span>
                      ) : null}
                    </div>
                  </div>
                  {item.kind === "hatch" ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button asChild size="sm" variant="soft">
                        <Link to="/lab">नोंद पहा</Link>
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="संपादित करा"
                        title="संपादित करा"
                        onClick={() => open("hatch", { editId: item.id })}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="काढा"
                        title="काढा"
                        className="text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                        onClick={() =>
                          setTaskToDelete({ kind: "hatch", id: item.id, title: item.title })
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <Button
                        size="sm"
                        onClick={() => {
                          const done = today || item.dueDate;
                          if (item.kind === "vaccine") farm.setVaccineDone(item.id, done);
                          else farm.setTaskDone(item.id, done);
                          toast.success("काम पूर्ण झाले");
                        }}
                      >
                        <Check />
                        पूर्ण
                      </Button>
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          if (item.kind === "vaccine") farm.postponeVaccine(item.id, nextDate);
                          else farm.postponeTask(item.id, nextDate);
                          toast.success("काम पुढे ढकलले");
                        }}
                      >
                        <Clock />
                        पुढे ढकला
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="संपादित करा"
                        title="संपादित करा"
                        onClick={() =>
                          open(item.kind === "vaccine" ? "vaccine" : "task", { editId: item.id })
                        }
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="काढा"
                        title="काढा"
                        className="text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                        onClick={() =>
                          setTaskToDelete({
                            kind: item.kind === "vaccine" ? "vaccine" : "task",
                            id: item.id,
                            title: item.title,
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {tasks.some((t) => t.kind === "vaccine") ? <VetDisclaimer /> : null}
      </Panel>

      {/* Horizontally Scrollable Finance Cards */}
      <section className="grid gap-2.5">
        <SectionHeader
          title="आर्थिक झलक"
          right={
            <span className="inline-flex items-center gap-1 font-display text-xs font-bold text-primary tabular-nums sm:text-sm">
              <TrendingUp className="size-4" />
              निव्वळ नफा: {fmtRupee(overallAcc.profit)}
            </span>
          }
        />
        <Link
          to="/accounts"
          className="grid gap-2 rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:grid-cols-2"
        >
          <div className="rounded-xl bg-tint-green/60 px-3 py-2">
            <div className="text-[11px] font-bold text-primary">
              उपलब्ध पैसे (Cash + Bank/UPI)
            </div>
            <div className="font-display text-xl font-extrabold tabular-nums text-primary">
              {fmtRupee(bal.totalAvailable)}
            </div>
          </div>
          <div className="rounded-xl bg-tint-amber/45 px-3 py-2">
            <div className="text-[11px] font-bold text-tint-amber-ink">
              निव्वळ नफा (Sales - Expenses)
            </div>
            <div
              className={`font-display text-xl font-extrabold tabular-nums ${
                overallAcc.profit < 0 ? "text-destructive" : "text-foreground"
              }`}
            >
              {fmtRupee(overallAcc.profit)}
            </div>
          </div>
          <p className="text-[11px] leading-snug text-muted-foreground sm:col-span-2">
            सुरुवातीची शिल्लक व उधारी/हस्तांतरणामुळे उपलब्ध पैसे बदलतात; निव्वळ नफा फक्त विक्री वजा खर्चावरून मोजला जातो.
          </p>
        </Link>
        <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
          <Link
            to="/accounts"
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                विक्री · {spanLabel}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-green text-tint-green-ink">
                <ShoppingCart className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-primary tabular-nums">
              {fmtRupee(stats.salesTotal)}
            </div>
          </Link>

          <Link
            to="/reports"
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                विकलेली अंडी · {spanLabel}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-amber text-tint-amber-ink">
                <Egg className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-foreground tabular-nums">
              {fmtNum(stats.eggsSold)}
            </div>
          </Link>

          {unlocked ? (
            <Link
              to="/credits"
              className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">ग्राहकांकडून येणे</span>
                <span className="grid size-7 place-items-center rounded-lg bg-tint-lilac text-tint-lilac-ink">
                  <HandCoins className="size-3.5" />
                </span>
              </div>
              <div className="mt-2 font-display text-2xl font-extrabold text-foreground tabular-nums">
                {fmtRupee(receivable)}
              </div>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openUpgradePrompt("credits")}
              className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-gold/55 bg-tint-amber/20 p-3.5 text-left shadow-card transition-colors hover:bg-tint-amber/35 sm:min-w-[185px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">ग्राहकांकडून येणे</span>
                <span className="grid size-7 place-items-center rounded-lg bg-pine text-gold">
                  <Lock className="size-3.5" />
                </span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1 font-display text-sm font-extrabold text-primary">
                <span>PRO मध्ये पहा</span>
              </div>
            </button>
          )}

          <Link
            to="/accounts"
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">खर्च · {spanLabel}</span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-rose text-tint-rose-ink">
                <Wallet className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-destructive tabular-nums">
              {fmtRupee(stats.expensesTotal)}
            </div>
          </Link>

          {unlocked ? (
            <Link
              to="/suppliers"
              className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">पुरवठादार देणे</span>
                <span className="grid size-7 place-items-center rounded-lg bg-tint-amber text-tint-amber-ink">
                  <Receipt className="size-3.5" />
                </span>
              </div>
              <div className="mt-2 font-display text-2xl font-extrabold text-foreground tabular-nums">
                {fmtRupee(payable)}
              </div>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openUpgradePrompt("suppliers")}
              className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-gold/55 bg-tint-amber/20 p-3.5 text-left shadow-card transition-colors hover:bg-tint-amber/35 sm:min-w-[185px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">पुरवठादार देणे</span>
                <span className="grid size-7 place-items-center rounded-lg bg-pine text-gold">
                  <Lock className="size-3.5" />
                </span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1 font-display text-sm font-extrabold text-primary">
                <span>PRO मध्ये पहा</span>
              </div>
            </button>
          )}
        </div>
      </section>

      {/* Bottom 7-Day Egg Production Chart */}
      <Panel>
        <SectionHeader
          title="मागील 7 दिवस: अंडी"
          sub={
            chart7
              ? `${fmtNum(chart7.eggs)} अंडी · सरासरी ${chart7.layRate}% उत्पादन`
              : "दैनिक अंडी उत्पादन"
          }
          right={
            <Link
              to="/reports"
              className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
            >
              पूर्ण आढावा <ChevronRight className="size-3.5" />
            </Link>
          }
        />
        <EggChart
          data={(chart7?.rows ?? []).map((r) => ({ label: r.date.slice(8), eggs: r.eggs }))}
        />
      </Panel>

      {/* Farm Type & Farm Switcher Dialog */}
      <Dialog open={switchOpen} onOpenChange={setSwitchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>फार्म प्रकार आणि फार्म बदला</DialogTitle>
            <DialogDescription>तुमच्या फार्मचा प्रकार किंवा सक्रिय फार्म निवडा.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <span className="text-xs font-bold text-muted-foreground">फार्मचा प्रकार</span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {FARM_TYPE_OPTIONS.map((ft) => (
                  <button
                    key={ft.value}
                    type="button"
                    onClick={() => {
                      farm.updateSettings({ farmType: ft.value });
                      toast.success(`${ft.label} निवडले`);
                    }}
                    className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition-colors ${
                      farmTypeLabel === ft.label
                        ? "border-pine bg-pine text-pine-foreground"
                        : "bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {ft.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2 border-t pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground">माझे फार्म्स</span>
                {!unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded bg-tint-amber px-1.5 py-0.5 text-[10px] font-bold text-tint-amber-ink">
                    <Lock className="size-2.5" />
                    PRO
                  </span>
                ) : null}
              </div>
              {unlocked ? (
                <>
                  <div className="grid gap-1.5">
                    {farmsMeta.farms.map((f) => {
                      const active = f.id === farmsMeta.activeId;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            if (!active) {
                              farm.switchFarm(f.id);
                              toast.success(`${f.name} सुरू केले`);
                            }
                            setSwitchOpen(false);
                          }}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm font-semibold ${
                            active ? "border-pine bg-tint-green text-primary" : "bg-background"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Building2 className="size-4" />
                            {f.name}
                          </span>
                          {active ? <Check className="size-4" /> : null}
                        </button>
                      );
                    })}
                  </div>
                  <Button variant="outline" size="sm" asChild onClick={() => setSwitchOpen(false)}>
                    <Link to="/more">नवीन फार्म जोडा किंवा सेटिंग्ज बदला</Link>
                  </Button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSwitchOpen(false);
                    openUpgradePrompt("multiFarm");
                  }}
                  className="flex items-center justify-between rounded-xl border border-gold/60 bg-tint-amber/30 px-3 py-2.5 text-left text-xs font-bold text-primary hover:bg-tint-amber/50"
                >
                  <span>एकापेक्षा जास्त फार्म / शेड जोडा</span>
                  <Lock className="size-4 text-primary" />
                </button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={taskToDelete !== null}
        onOpenChange={(o) => !o && setTaskToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ही नोंद नक्की काढायची का?</AlertDialogTitle>
            <AlertDialogDescription>
              {taskToDelete?.title ? `${taskToDelete.title} · ` : ""}ही क्रिया परत आणता येणार नाही.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const target = taskToDelete;
                setTaskToDelete(null);
                if (!target) return;
                if (target.kind === "vaccine") farm.deleteVaccine(target.id);
                else if (target.kind === "hatch") farm.deleteHatch(target.id);
                else farm.deleteTask(target.id);
                toast.success("नोंद काढली");
              }}
            >
              काढा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
