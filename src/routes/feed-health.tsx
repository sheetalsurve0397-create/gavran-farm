import { createFileRoute } from "@tanstack/react-router";
import { Leaf, Lock, Plus, Syringe, Wheat } from "lucide-react";
import { useState } from "react";
import { useForms } from "@/components/farm/forms-context";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { RowActions } from "@/components/farm/row-actions";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import {
  EmptyNote,
  PageTitle,
  Panel,
  SectionHeader,
  StatCard,
  VetDisclaimer,
} from "@/components/farm/ui-bits";
import { VaccineRow } from "@/components/farm/vaccine-list";
import { Button } from "@/components/ui/button";
import { feedStock, feedStocks, upcomingVaccines } from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { tr, useLang } from "@/lib/i18n";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/feed-health")({
  head: () =>
    buildPageHead({
      title: "खाद्य व आरोग्य ट्रॅकर | Feed Stock & Poultry Health · GavRan Farm",
      description:
        "खाद्य साठा, खाद्य खरेदी नोंदी, हर्बल काळजी आणि पक्ष्यांचे लसीकरण वेळापत्रक. Track poultry feed inventory, herbal care & vaccination schedule.",
      path: "/feed-health",
    }),
  component: FeedHealthPage,
});

function FeedHealthPage() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const guardHealth = (fn: () => void) => {
    if (!unlocked) {
      openUpgradePrompt("feedHealth");
      return;
    }
    fn();
  };

  const [showAllPurchases, setShowAllPurchases] = useState(false);
  const stock = feedStock(d);
  const byType = feedStocks(d).filter((f) => f.bought > 0 || f.used > 0);
  const dueVaccines = today ? upcomingVaccines(d, today, 7) : [];
  const allVaccines = [...d.vaccines].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const allPurchases = [...d.feedPurchases].sort((a, b) => b.date.localeCompare(a.date));
  const purchases = showAllPurchases ? allPurchases : allPurchases.slice(0, 15);
  const HEALTH_CATEGORIES = new Set(["औषध", "लस", "हर्बल", "औषध / लस", "हर्बल / आयुर्वेदिक"]);
  const healthRecords = [...(d.expenses ?? [])]
    .filter((ex) => HEALTH_CATEGORIES.has(ex.category))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="grid gap-5">
      <PageTitle title="खाद्य व आरोग्य" sub="उपलब्ध खाद्य साठा, खरेदी, हर्बल व लसीकरण" />
      {!unlocked ? <ProViewOnlyBanner feature="feedHealth" /> : null}

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="खाद्य शिल्लक"
          value={fmtKg(stock, lang)}
          icon={Wheat}
          tint="green"
          featured
        />
        <StatCard
          label="लसीकरण आठवणी"
          value={fmtNum(dueVaccines.length)}
          icon={Syringe}
          tint="amber"
        />
      </div>

      <Panel>
        <SectionHeader
          title="खाद्य साठा प्रकारानुसार"
          right={
            <Button size="sm" onClick={() => guardHealth(() => open("feed"))}>
              {unlocked ? <Plus /> : <Lock className="size-3.5" />}
              खाद्य खरेदी
            </Button>
          }
        />
        {byType.length === 0 ? (
          <EmptyNote>अजून खाद्य साठा नोंदवला नाही.</EmptyNote>
        ) : (
          <ul className="grid gap-3">
            {byType.map((f) => (
              <li key={f.type} className="rounded-2xl border bg-muted/40 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{tr(f.type, lang)}</span>
                  <span className="font-display font-bold tabular-nums text-primary">
                    {fmtKg(f.remaining, lang)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.round(f.percent)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
                  <span>खरेदी: {fmtKg(f.bought, lang)}</span>
                  <span>वापर: {fmtKg(f.used, lang)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader
          title="लसीकरण व आरोग्य"
          right={
            <Button size="sm" variant="soft" onClick={() => guardHealth(() => open("vaccine"))}>
              {unlocked ? <Plus /> : <Lock className="size-3.5" />}
              लस आठवण जोडा
            </Button>
          }
        />
        {allVaccines.length === 0 ? (
          <EmptyNote>अजून लसीकरण आठवण नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {allVaccines.map((v) => (
              <VaccineRow key={v.id} v={v} today={today} showBatch allowDelete guardPro />
            ))}
          </ul>
        )}
        <VetDisclaimer />
      </Panel>

      <Panel>
        <SectionHeader
          title="हर्बल व औषध नोंदी"
          sub="हर्बल टॉनिक, आयुर्वेदिक व औषधी खर्च नोंदी"
          right={
            <Button size="sm" variant="soft" onClick={() => guardHealth(() => open("expense"))}>
              {unlocked ? <Leaf /> : <Lock className="size-3.5" />}
              हर्बल / औषध नोंद
            </Button>
          }
        />
        {healthRecords.length === 0 ? (
          <EmptyNote>अजून हर्बल किंवा औषधाची नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {healthRecords.map((ex) => (
              <li
                key={ex.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {ex.title} · <span className="tabular-nums">{fmtRupee(ex.amount)}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(ex.date)} · {ex.category}
                    {ex.note ? ` · ${ex.note}` : ""}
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
        <VetDisclaimer />
      </Panel>

      <Panel>
        <SectionHeader title="अलीकडील खाद्य खरेदी" />
        {purchases.length === 0 ? (
          <EmptyNote>अजून खाद्य खरेदी नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {purchases.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {tr(p.feedType, lang)} · {fmtKg(p.qtyKg, lang)}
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
        {allPurchases.length > 15 ? (
          <Button
            type="button"
            variant="soft"
            size="sm"
            className="mt-3 w-full"
            onClick={() => setShowAllPurchases((v) => !v)}
          >
            {showAllPurchases ? "कमी दाखवा" : `सर्व पहा (${fmtNum(allPurchases.length)})`}
          </Button>
        ) : null}
      </Panel>
    </div>
  );
}
