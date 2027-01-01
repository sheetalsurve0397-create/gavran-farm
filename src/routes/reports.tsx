import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Download, Egg, EggOff, Lock, Skull, Wheat } from "lucide-react";
import { useEffect, useState } from "react";
import { EggChart } from "@/components/farm/egg-chart";
import { useForms } from "@/components/farm/forms-context";
import { RowActions } from "@/components/farm/row-actions";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { eggLayingBirds, lastNDaysEggs, monthSummary, mortalityByCause } from "@/lib/farm/calc";
import { formatDate, marathiMonth, monthKey } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/reports")({
  head: () =>
    buildPageHead({
      title: "आढावा व आकडेवारी | Farm Reports & Analytics · GavRan Farm",
      description:
        "महिन्याचा अंडी उत्पादन, खाद्य वापर, विक्री आणि खर्चाचा सविस्तर आढावा. Visual poultry farm reports for eggs, feed, sales & expenses.",
      path: "/reports",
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
      <span className={strong ? "font-display text-base font-bold text-primary" : "font-semibold"}>
        {value}
      </span>
    </div>
  );
}

function Reports() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const [ym, setYm] = useState("");
  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const s = monthSummary(d, ym);
  const causes = mortalityByCause(d, ym);
  const layBirds = eggLayingBirds(d);
  const week = today
    ? lastNDaysEggs(d, today, 7).map((x) => ({
        label: formatDate(x.date).slice(0, 2),
        eggs: x.eggs,
      }))
    : [];
  const weekEggs = week.reduce((a, b) => a + b.eggs, 0);
  const layRate = layBirds > 0 && week.length ? Math.round((weekEggs / 7 / layBirds) * 100) : 0;

  const entries = d.daily
    .filter((e) => monthKey(e.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const purchases = d.feedPurchases
    .filter((p) => monthKey(p.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const expenses = (d.expenses ?? [])
    .filter((ex) => monthKey(ex.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";

  return (
    <div className="grid gap-5">
      <PageTitle title="आढावा" sub="उत्पादन, खाद्य आणि पैशांचा हिशोब" />

      <Panel>
        <SectionHeader
          title="मागील 7 दिवस अंडी"
          sub={`एकूण ${fmtNum(weekEggs)} अंडी · सरासरी उत्पादन ${layRate}%`}
        />
        <ClientOnly fallback={<div className="h-44" />}>
          <EggChart data={week} />
        </ClientOnly>
      </Panel>

      <div className="flex items-center justify-between rounded-2xl border bg-card p-2 shadow-card">
        <button
          type="button"
          aria-label="मागील महिना"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          onClick={() => {
            if (!unlocked) {
              openUpgradePrompt("monthSpan");
              return;
            }
            setYm(shiftMonth(ym, -1));
          }}
        >
          {unlocked ? <ChevronLeft className="size-5" /> : <Lock className="size-4 text-primary" />}
        </button>
        <span className="font-display text-lg font-bold">{ym ? marathiMonth(ym, lang) : ""}</span>
        <button
          type="button"
          aria-label="पुढील महिना"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          onClick={() => {
            if (!unlocked) {
              openUpgradePrompt("monthSpan");
              return;
            }
            setYm(shiftMonth(ym, 1));
          }}
        >
          {unlocked ? <ChevronRight className="size-5" /> : <Lock className="size-4 text-primary" />}
        </button>
      </div>

      <Panel>
        <SectionHeader
          title="महिन्याचा सारांश"
          right={
            <Button
              size="sm"
              variant={unlocked ? "soft" : "outline"}
              onClick={() => {
                if (!unlocked) {
                  openUpgradePrompt("csvExport");
                  return;
                }
                const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
                const rows = [
                  ["प्रकार", "तारीख", "तपशील", "प्रमाण", "रक्कम (₹)"],
                  ...entries.map((e) => [
                    "रोजची नोंद",
                    e.date,
                    `अंडी ${e.eggs}, फुटलेली ${e.brokenEggs}, मृत ${e.mortality}${e.mortality > 0 && e.mortalityCause ? ` (${e.mortalityCause})` : ""}${e.note ? ` · ${e.note}` : ""}`,
                    `${e.feedUsedKg} kg खाद्य`,
                    "",
                  ]),
                  ...d.sales
                    .filter((x) => monthKey(x.date) === ym)
                    .map((x) => [
                      "विक्री",
                      x.date,
                      `${x.item}${x.note ? ` · ${x.note}` : ""}`,
                      x.qty,
                      x.total,
                    ]),
                  ...purchases.map((p) => [
                    "खाद्य खरेदी",
                    p.date,
                    `${p.feedType}${p.supplier ? ` · ${p.supplier}` : ""}`,
                    `${p.qtyKg} kg`,
                    p.total,
                  ]),
                  ...expenses.map((ex) => [
                    "खर्च",
                    ex.date,
                    `${ex.category} · ${ex.title}${ex.supplier ? ` · ${ex.supplier}` : ""}`,
                    "",
                    ex.amount,
                  ]),
                ];
                const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\n");
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `GavRan-Farm-${ym || "report"}.csv`;
                a.click();
                URL.revokeObjectURL(a.href);
              }}
            >
              {unlocked ? <Download /> : <Lock className="size-3.5 text-primary" />}
              <span>CSV / Excel</span>
            </Button>
          }
        />
        <div className="divide-y">
          <Row label="एकूण अंडी" value={fmtNum(s.eggs)} />
          <Row label="फुटलेली अंडी" value={fmtNum(s.brokenEggs)} />
          <Row label="विकलेली अंडी" value={fmtNum(s.eggsSold)} />
          <Row label="खाद्य वापर" value={fmtKg(s.feedUsedKg, lang)} />
          <Row
            label="खाद्य खरेदी"
            value={`${fmtKg(s.feedBoughtKg, lang)} · ${fmtRupee(s.feedCost)}`}
          />
          <Row label="इतर खर्च (औषध, मजुरी इ.)" value={fmtRupee(s.otherExpenses)} />
          {s.batchCost > 0 ? <Row label="बॅच खरेदी खर्च" value={fmtRupee(s.batchCost)} /> : null}
          <Row label="मृत पक्षी" value={fmtNum(s.mortality)} />
          <Row label="एकूण विक्री" value={fmtRupee(s.salesTotal)} />
          <Row label="मिळालेली रोख रक्कम" value={fmtRupee(s.cashReceived)} />
          <Row label="दिलेली रोख रक्कम" value={fmtRupee(s.cashOut)} />
          <Row label="रोख जमा − रोख खर्च" value={fmtRupee(s.netCashFlow)} strong />
        </div>
        {causes.length > 0 ? (
          unlocked ? (
            <div className="mt-3 rounded-xl bg-tint-rose/60 px-3 py-2.5 text-xs">
              <div className="mb-1.5 font-bold text-tint-rose-ink">मृत्यू कारणांचा सारांश</div>
              <div className="flex flex-wrap gap-1.5">
                {causes.map((c) => (
                  <span
                    key={c.cause}
                    className="inline-flex items-center gap-1 rounded-lg bg-card px-2 py-1 font-semibold text-foreground shadow-card"
                  >
                    <span>{c.cause}:</span>
                    <span className="text-destructive">{fmtNum(c.count)}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openUpgradePrompt("batches")}
              className="mt-3 flex w-full items-center justify-between gap-2 rounded-xl border border-gold/50 bg-tint-amber/35 px-3 py-2.5 text-left text-xs font-bold text-primary transition-colors hover:bg-tint-amber/60"
            >
              <span className="flex items-center gap-2">
                <Lock className="size-3.5 shrink-0 text-gold-deep" />
                <span>मृत्यू कारणांचा सारांश</span>
              </span>
              <span
                data-no-translate
                className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-gold-foreground"
              >
                PRO
              </span>
            </button>
          )
        ) : null}
      </Panel>

      <Panel>
        <SectionHeader title="रोजच्या नोंदी" sub="या महिन्यातील अंडी / खाद्य नोंदी" />
        {entries.length === 0 ? (
          <EmptyNote>या महिन्यात अजून नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {entries.map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">
                    {formatDate(e.date)}
                    {e.batchId ? (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {batchName(e.batchId)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Egg className="size-3" />
                      {fmtNum(e.eggs)}
                    </span>
                    {e.brokenEggs ? (
                      <span className="inline-flex items-center gap-1 text-tint-rose-ink">
                        <EggOff className="size-3" />
                        {fmtNum(e.brokenEggs)} फुटली
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Wheat className="size-3" />
                      {fmtKg(e.feedUsedKg, lang)}
                    </span>
                    {e.mortality ? (
                      <span className="inline-flex items-center gap-1 text-destructive">
                        <Skull className="size-3" />
                        {fmtNum(e.mortality)}
                        {e.mortalityCause ? ` (${e.mortalityCause})` : ""}
                      </span>
                    ) : null}
                  </div>
                </div>
                <RowActions
                  onEdit={() => open("daily", { editId: e.id })}
                  onDelete={(reason) => farm.deleteDaily(e.id, reason)}
                />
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
              <li
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {p.feedType} · {fmtKg(p.qtyKg, lang)}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(p.date)} · {fmtRupee(p.total)}
                    {p.supplier ? ` · ${p.supplier}` : ""}
                  </div>
                </div>
                <RowActions
                  onEdit={() => open("feed", { editId: p.id })}
                  onDelete={(reason) => farm.deleteFeedPurchase(p.id, reason)}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="खर्च नोंदी" />
        {expenses.length === 0 ? (
          <EmptyNote>या महिन्यात इतर खर्च नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {expenses.map((ex) => (
              <li
                key={ex.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {ex.title} · {fmtRupee(ex.amount)}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(ex.date)} · {ex.category}
                    {ex.supplier ? ` · ${ex.supplier}` : ""}
                  </div>
                </div>
                <RowActions
                  onEdit={() => open("expense", { editId: ex.id })}
                  onDelete={(reason) => farm.deleteExpense(ex.id, reason)}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
