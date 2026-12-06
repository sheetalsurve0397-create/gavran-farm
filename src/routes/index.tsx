import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, BellRing, Bird, ChevronRight, Egg, EggOff, FlaskConical, HandCoins, Package, ShoppingCart, Sparkles, Wallet, Wheat } from "lucide-react";
import { useForms } from "@/components/farm/forms-context";
import { Panel, SectionHeader, StatCard } from "@/components/farm/ui-bits";
import { VaccineRow } from "@/components/farm/vaccine-list";
import { EggChart } from "@/components/farm/egg-chart";
import { useState } from "react";
import { eggPeriodSummary, brokenOn, eggsOn, hatchTotals, eggStock, monthSummary, feedStock, pendingCredit, totalBirds, upcomingVaccines } from "@/lib/farm/calc";
import { formatDate, monthKey } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { setDemoMode, useDemoMode, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "मुख्य | GavRanFarm" },
      { name: "description", content: "आजचा फार्म आढावा: एकूण पक्षी, आजची अंडी, शिल्लक अंडी, खाद्य साठा आणि येणे बाकी." },
      { property: "og:title", content: "मुख्य | GavRanFarm" },
      { property: "og:description", content: "आजचा फार्म आढावा: एकूण पक्षी, आजची अंडी, शिल्लक अंडी, खाद्य साठा आणि येणे बाकी." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function QuickButton({ label, icon: Icon, onClick, tone }: { label: string; icon: typeof Egg; onClick: () => void; tone: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border bg-card px-2.5 py-3 text-left shadow-card transition-transform active:scale-[0.98]"
    >
      <span className={`grid size-8 place-items-center rounded-xl ${tone}`}>
        <Icon className="size-4" />
      </span>
      <span className="text-[15px] font-semibold leading-tight text-foreground">{label}</span>
      <ChevronRight className="size-3.5 text-muted-foreground" />
    </button>
  );
}

const FARM_TYPES = ["अंडी", "मांस", "हॅचरी / इनक्युबेटर", "मिश्रित"] as const;

function Home() {
  const [farmType, setFarmType] = useState<(typeof FARM_TYPES)[number]>("मिश्रित");
  const d = useFarm();
  const demo = useDemoMode();
  const hatch = hatchTotals(d);
  const showHatch = farmType === "हॅचरी / इनक्युबेटर" || farmType === "मिश्रित";
  const today = useToday();
  const { open } = useForms();
  const reminders = today ? upcomingVaccines(d, today) : [];
  const feed = feedStock(d);
  const [days, setDays] = useState<7 | 30>(7);
  const period = today ? eggPeriodSummary(d, today, days) : null;
  const lowFeed = d.feedPurchases.length > 0 && feed < 50;

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 animate-rise">
        <h1 className="font-display text-xl font-bold text-foreground">नमस्कार, शेतकरी मित्रा 👋</h1>
        <button
          type="button"
          aria-pressed={demo}
          onClick={() => setDemoMode(!demo)}
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold shadow-card ${demo ? "border-gold bg-pine text-pine-foreground" : "border-gold bg-card text-primary"}`}
        >
          <span className="flex items-center gap-2"><Sparkles className="size-5 shrink-0 text-gold" />नमुना डेटा (Demo Mode)</span>
          <span className={`rounded-full px-3 py-1 text-xs ${demo ? "bg-gold text-gold-foreground" : "bg-secondary text-primary"}`}>{demo ? "चालू" : "बंद"}</span>
        </button>
        {demo ? <p className="text-xs text-muted-foreground">हा नमुना डेटा आहे. तुमच्या खऱ्या नोंदी सुरक्षित आहेत; पाहण्यासाठी नमुना डेटा बंद करा.</p> : null}
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="फार्म प्रकार">
          {FARM_TYPES.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={farmType === f}
              onClick={() => setFarmType(f)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${farmType === f ? "border-pine bg-pine text-pine-foreground" : "border-card-line bg-card text-foreground"}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-start gap-2.5 rounded-xl border border-alert-line bg-alert p-3 text-sm text-alert-ink">
          <BellRing className="mt-0.5 size-4 shrink-0" />
          <span><b>सूचना व आठवण</b> · {lowFeed ? `खाद्य फक्त ${fmtKg(feed)} शिल्लक आहे` : reminders.length > 0 ? `${fmtNum(reminders.length)} लसीकरण बाकी` : "लसीकरण आणि खाद्य साठा तपासा"}</span>
        </div>
      </section>

      <section className="animate-rise" style={{ animationDelay: "60ms" }}>
        <SectionHeader
          title="आजचा फार्म आढावा"
          sub="रोजचे काम, उपलब्ध साठा आणि महत्त्वाच्या सूचना"
          right={<span className="font-display text-base font-semibold text-foreground">{today ? formatDate(today) : ""}</span>}
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard label="एकूण पक्षी" value={fmtNum(totalBirds(d))} icon={Bird} tint="green" featured />
          <StatCard label="आजची अंडी" value={fmtNum(today ? eggsOn(d, today) : 0)} icon={Egg} tint="amber" />
          <StatCard label="शिल्लक अंडी" value={fmtNum(eggStock(d))} icon={Package} tint="sky" />
          <StatCard label="खाद्य शिल्लक" value={fmtKg(feed)} icon={Wheat} tint="green" />
          <StatCard label="येणे बाकी" value={fmtRupee(pendingCredit(d))} icon={HandCoins} tint="lilac" />
          <StatCard
            label="फुटलेली अंडी"
            value={fmtNum(today ? brokenOn(d, today) : 0)}
            icon={EggOff}
            tint="rose"
            sub={today ? `या महिन्यात ${fmtNum(monthSummary(d, monthKey(today)).brokenEggs)}` : "आज"}
          />
          {showHatch ? (
            <>
              <StatCard label="इनक्युबेटरमधील अंडी" value={fmtNum(hatch.eggsSet)} icon={FlaskConical} tint="amber" />
              <StatCard label="उबवलेली पिल्ले" value={fmtNum(hatch.hatched)} icon={Bird} tint="green" />
            </>
          ) : null}
        </div>
      </section>

      <Panel>
        <SectionHeader
          title="अंडी उत्पादन"
          sub={period ? `${fmtNum(period.eggs)} अंडी · ${period.layRate}%` : ""}
          right={
            <div className="flex gap-1 rounded-full bg-secondary p-1 text-xs font-semibold">
              {([7, 30] as const).map((n) => (
                <button key={n} type="button" onClick={() => setDays(n)} className={`rounded-full px-3 py-1 ${days === n ? "bg-primary text-primary-foreground" : "text-primary"}`}>
                  {n === 7 ? "७ दिवस" : "३० दिवस"}
                </button>
              ))}
            </div>
          }
        />
        <EggChart data={(period?.rows ?? []).map((r) => ({ label: r.date.slice(8), eggs: r.eggs }))} />
      </Panel>

      {reminders.length > 0 || lowFeed ? (
        <Panel className="border-gold/50">
          <SectionHeader title="महत्त्वाच्या सूचना" sub="लसीकरण आणि साठ्याची आठवण" />
          {lowFeed ? (
            <div className="mb-2 flex items-center gap-3 rounded-2xl bg-tint-rose p-3 text-sm text-tint-rose-ink">
              <AlertTriangle className="size-5 shrink-0" />
              <span className="min-w-0 flex-1">खाद्य फक्त {fmtKg(feed)} शिल्लक आहे.</span>
              <button type="button" className="font-bold underline" onClick={() => open("feed")}>
                खरेदी नोंद
              </button>
            </div>
          ) : null}
          {reminders.length > 0 ? (
            <ul className="divide-y">
              {reminders.slice(0, 4).map((v) => (
                <VaccineRow key={v.id} v={v} today={today} showBatch />
              ))}
            </ul>
          ) : null}
        </Panel>
      ) : null}

      <Panel>
        <SectionHeader title="रोजच्या नोंदी · एक क्लिकमध्ये" sub="नोंद भरल्यानंतर माहिती आपोआप अपडेट होते." />
        <div className="grid grid-cols-2 gap-3">
          <QuickButton label="अंडी / खाद्य" icon={Egg} tone="bg-tint-amber text-tint-amber-ink" onClick={() => open("daily")} />
          <QuickButton label="विक्री" icon={ShoppingCart} tone="bg-tint-green text-tint-green-ink" onClick={() => open("sale")} />
          <QuickButton label="खाद्य खरेदी" icon={Wheat} tone="bg-tint-sky text-tint-sky-ink" onClick={() => open("feed")} />
          <QuickButton label="जमा रक्कम" icon={Wallet} tone="bg-tint-lilac text-tint-lilac-ink" onClick={() => open("payment")} />
        </div>
      </Panel>

      {d.batches.length === 0 ? (
        <Panel className="bg-tint-green">
          <p className="text-sm text-foreground">
            सुरुवात करण्यासाठी तुमची पहिली बॅच जोडा. पक्षी संख्या आणि लसीकरण आठवण आपोआप तयार होतील.
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => open("batch")} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
              + नवीन बॅच
            </button>
            <Link to="/more" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-primary">
              बॅच पहा
            </Link>
          </div>
        </Panel>
      ) : null}

    </div>
  );
}
