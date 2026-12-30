import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, FileDown } from "lucide-react";
import { useEffect, useState } from "react";
import { ProLockCard, useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { accountingSummary, monthSummary, monthlyFcr } from "@/lib/farm/calc";
import { marathiMonth, monthKey } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { monthlyPdf } from "@/lib/farm/pdf";
import { useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/monthly")({
  head: () =>
    buildPageHead({
      title: "मासिक अहवाल व FCR | Monthly Profit & FCR Report · GavRan Farm",
      description:
        "महिन्याचा अंडी उत्पादन, खाद्य वापर, विक्री, खर्च, नफा-तोटा आणि FCR अहवाल PDF/CSV सह. Monthly poultry farm P&L and feed conversion ratio reports.",
      path: "/monthly",
    }),
  component: MonthlyPage,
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
      <span
        className={cn(
          "tabular-nums",
          strong ? "font-display text-base font-bold text-primary" : "font-semibold",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function MonthlyPage() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const { unlocked } = useUpgradePrompt();
  const [ym, setYm] = useState("");

  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const s = monthSummary(d, ym);
  const acc = accountingSummary(d, ym || undefined);
  const fcr = monthlyFcr(d, ym || undefined);

  if (!unlocked) {
    return (
      <div className="grid gap-5">
        <PageTitle title="मासिक अहवाल" sub="महिन्याचा उत्पादन, नफा-तोटा आणि FCR अहवाल" />
        <ProLockCard feature="monthlyReport" />
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <PageTitle title="मासिक अहवाल" sub="महिन्याचा उत्पादन, नफा-तोटा आणि FCR अहवाल" />

      <div className="flex items-center justify-between rounded-2xl border bg-card p-2 shadow-card">
        <button
          type="button"
          aria-label="मागील महिना"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          onClick={() => ym && setYm(shiftMonth(ym, -1))}
        >
          <ChevronLeft className="size-5" />
        </button>
        <span className="font-display text-lg font-bold">{ym ? marathiMonth(ym, lang) : ""}</span>
        <button
          type="button"
          aria-label="पुढील महिना"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          onClick={() => ym && setYm(shiftMonth(ym, 1))}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <Panel>
        <SectionHeader title="मासिक नफा-तोटा व FCR अहवाल" sub={ym} />
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="min-w-0 rounded-2xl bg-tint-green p-2 sm:p-2.5">
            <div className="text-[11px] text-muted-foreground sm:text-xs">एकूण विक्री</div>
            <div className="break-words font-display text-sm font-bold leading-tight tabular-nums sm:text-base">
              {fmtRupee(acc.revenue)}
            </div>
          </div>
          <div className="min-w-0 rounded-2xl bg-tint-rose p-2 sm:p-2.5">
            <div className="text-[11px] text-muted-foreground sm:text-xs">एकूण खर्च</div>
            <div className="break-words font-display text-sm font-bold leading-tight tabular-nums sm:text-base">
              {fmtRupee(acc.expenses)}
            </div>
          </div>
          <div className="min-w-0 rounded-2xl bg-tint-amber p-2 sm:p-2.5">
            <div className="text-[11px] text-muted-foreground sm:text-xs">
              {acc.profit >= 0 ? "अंदाजित नफा" : "अंदाजित तोटा"}
            </div>
            <div
              className={cn(
                "break-words font-display text-sm font-bold leading-tight tabular-nums sm:text-base",
                acc.profit < 0 && "text-destructive",
              )}
            >
              {fmtRupee(Math.abs(acc.profit))}
            </div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border bg-muted/40 p-2.5 text-center text-xs">
          <div>
            <div className="text-muted-foreground">FCR</div>
            <div className="font-display text-sm font-bold text-primary tabular-nums">
              {fcr.fcr !== null ? fmtNum(fcr.fcr) : "—"}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground">खाद्य / 12 अंडी</div>
            <div className="font-bold tabular-nums">
              {fcr.feedPerDozenKg !== null ? fmtKg(fcr.feedPerDozenKg, lang) : "—"}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground">
              {fcr.meatFcr !== null ? "वजन FCR" : "खाद्य / अंडे"}
            </div>
            <div className="font-bold tabular-nums">
              {fcr.meatFcr !== null
                ? fmtNum(fcr.meatFcr)
                : fcr.feedPerEggG !== null
                  ? `${fmtNum(fcr.feedPerEggG)} ग्रॅम`
                  : "—"}
            </div>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          नोंदवलेल्या विक्री, खर्च व खाद्य आकड्यांवर आधारित हिशोब.
        </p>
        <Button
          className="mt-3 w-full"
          variant="soft"
          disabled={!ym}
          onClick={() => void monthlyPdf(d, ym)}
        >
          <FileDown />
          मासिक हिशोब PDF
        </Button>
      </Panel>

      <Panel>
        <SectionHeader title="महिन्याचा सारांश" />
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
          <Row label="रोख जमा − रोख खर्च" value={fmtRupee(s.netCashFlow)} />
          <Row
            label={acc.profit >= 0 ? "अंदाजित नफा" : "अंदाजित तोटा"}
            value={fmtRupee(Math.abs(acc.profit))}
            strong
          />
        </div>
      </Panel>
    </div>
  );
}
