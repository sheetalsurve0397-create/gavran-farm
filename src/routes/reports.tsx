import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Egg, Skull, Trash2, Wheat } from "lucide-react";
import { useEffect, useState } from "react";
import { EggChart } from "@/components/farm/egg-chart";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { lastNDaysEggs, monthSummary, totalBirds } from "@/lib/farm/calc";
import { formatDate, marathiMonth, monthKey } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "आढावा | GavRanFarm" },
      { name: "description", content: "महिन्याचा अंडी उत्पादन, खाद्य वापर, विक्री आणि खर्चाचा आढावा." },
      { property: "og:title", content: "आढावा | GavRanFarm" },
      { property: "og:description", content: "महिन्याचा अंडी उत्पादन, खाद्य वापर, विक्री आणि खर्चाचा आढावा." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Reports,
});

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-display text-base font-bold text-primary" : "font-semibold"}>{value}</span>
    </div>
  );
}

function Reports() {
  const d = useFarm();
  const today = useToday();
  const [ym, setYm] = useState("");
  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const s = monthSummary(d, ym);
  const birds = totalBirds(d);
  const week = today
    ? lastNDaysEggs(d, today, 7).map((x) => ({ label: formatDate(x.date).slice(0, 2), eggs: x.eggs }))
    : [];
  const weekEggs = week.reduce((a, b) => a + b.eggs, 0);
  const layRate = birds > 0 && week.length ? Math.round((weekEggs / 7 / birds) * 100) : 0;
  const net = s.cashReceived - s.feedCost;

  const entries = d.daily.filter((e) => monthKey(e.date) === ym).sort((a, b) => b.date.localeCompare(a.date));
  const purchases = d.feedPurchases.filter((p) => monthKey(p.date) === ym).sort((a, b) => b.date.localeCompare(a.date));
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";

  return (
    <div className="grid gap-5">
      <PageTitle title="आढावा" sub="उत्पादन, खाद्य आणि पैशांचा हिशोब" />

      <Panel>
        <SectionHeader title="मागील ७ दिवस अंडी" sub={`एकूण ${fmtNum(weekEggs)} अंडी · सरासरी उत्पादन ${layRate}%`} />
        <ClientOnly fallback={<div className="h-44" />}>
          <EggChart data={week} />
        </ClientOnly>
      </Panel>

      <div className="flex items-center justify-between rounded-2xl border bg-card p-2 shadow-card">
        <button type="button" aria-label="मागील महिना" className="grid size-10 place-items-center rounded-xl hover:bg-muted" onClick={() => setYm(shiftMonth(ym, -1))}>
          <ChevronLeft className="size-5" />
        </button>
        <span className="font-display text-lg font-bold">{ym ? marathiMonth(ym) : ""}</span>
        <button type="button" aria-label="पुढील महिना" className="grid size-10 place-items-center rounded-xl hover:bg-muted" onClick={() => setYm(shiftMonth(ym, 1))}>
          <ChevronRight className="size-5" />
        </button>
      </div>

      <Panel>
        <SectionHeader title="महिन्याचा सारांश" />
        <div className="divide-y">
          <Row label="एकूण अंडी" value={fmtNum(s.eggs)} />
          <Row label="फुटलेली अंडी" value={fmtNum(s.brokenEggs)} />
          <Row label="विकलेली अंडी" value={fmtNum(s.eggsSold)} />
          <Row label="खाद्य वापर" value={fmtKg(s.feedUsedKg)} />
          <Row label="खाद्य खरेदी" value={`${fmtKg(s.feedBoughtKg)} · ${fmtRupee(s.feedCost)}`} />
          <Row label="मृत पक्षी" value={fmtNum(s.mortality)} />
          <Row label="एकूण विक्री" value={fmtRupee(s.salesTotal)} />
          <Row label="मिळालेली रोख रक्कम" value={fmtRupee(s.cashReceived)} />
          <Row label="रोख जमा − खाद्य खर्च" value={fmtRupee(net)} strong />
        </div>
      </Panel>

      <Panel>
        <SectionHeader title="रोजच्या नोंदी" sub="या महिन्यातील अंडी / खाद्य नोंदी" />
        {entries.length === 0 ? (
          <EmptyNote>या महिन्यात अजून नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {entries.map((e) => (
              <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">
                    {formatDate(e.date)}
                    {e.batchId ? <span className="font-normal text-muted-foreground"> · {batchName(e.batchId)}</span> : null}
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Egg className="size-3" />{fmtNum(e.eggs)}{e.brokenEggs ? ` (${fmtNum(e.brokenEggs)} फुटली)` : ""}</span>
                    <span className="inline-flex items-center gap-1"><Wheat className="size-3" />{fmtKg(e.feedUsedKg)}</span>
                    {e.mortality ? <span className="inline-flex items-center gap-1 text-destructive"><Skull className="size-3" />{fmtNum(e.mortality)}</span> : null}
                  </div>
                </div>
                <button type="button" aria-label="नोंद काढा" className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-destructive" onClick={() => window.confirm("ही नोंद काढायची?") && farm.deleteDaily(e.id)}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="खाद्य खरेदी" />
        {purchases.length === 0 ? (
          <EmptyNote>या महिन्यात खाद्य खरेदी नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {purchases.map((p) => (
              <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{p.feedType} · {fmtKg(p.qtyKg)}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(p.date)} · {fmtRupee(p.total)}{p.supplier ? ` · ${p.supplier}` : ""}
                  </div>
                </div>
                <button type="button" aria-label="खरेदी काढा" className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-destructive" onClick={() => window.confirm("ही खरेदी नोंद काढायची?") && farm.deleteFeedPurchase(p.id)}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
