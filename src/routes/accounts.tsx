import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  HandCoins,
  Lock,
  Receipt,
  ShoppingCart,
  UserPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { CustomerLedgerSection } from "@/components/farm/customer-ledger-section";
import { useForms } from "@/components/farm/forms-context";
import { RowActions } from "@/components/farm/row-actions";
import { ProLockCard, useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  accountingSummary,
  availableBalance,
  monthlyFcr,
  pendingCredit,
  pendingPayable,
  supplierLedgers,
} from "@/lib/farm/calc";
import { formatDate, marathiMonth, monthKey } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { monthlyPdf } from "@/lib/farm/pdf";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS, SALE_ITEM_UNITS } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/accounts")({
  head: () =>
    buildPageHead({
      title: "पैसा व हिशोब | Accounts, Profit & Expense · GavRan Farm",
      description:
        "फार्मची विक्री, खर्च, ग्राहक उधारी, पुरवठादार देणी आणि नफा-तोटा हिशोब. Poultry farm accounts, cashflow, profit & loss ledger.",
      path: "/accounts",
    }),
  component: Accounts,
});

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

function Accounts() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const today = useToday();
  const lang = useLang();
  const [ym, setYm] = useState("");
  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const acc = accountingSummary(d, ym || undefined);
  const overallAcc = accountingSummary(d);
  const bal = availableBalance(d);
  const fcr = monthlyFcr(d, ym || undefined);
  const [showAllCashSales, setShowAllCashSales] = useState(false);
  const allCashSales = d.sales
    .filter((s) => !s.customerId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const cashSales = showAllCashSales ? allCashSales : allCashSales.slice(0, 10);
  const transfers = [...(d.transfers ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const payable = pendingPayable(d);
  const suppliers = supplierLedgers(d).filter((s) => s.due > 0);

  return (
    <div className="grid gap-5">
      <PageTitle title="पैशांचा हिशोब" sub="उपलब्ध पैसे, निव्वळ नफा, ग्राहक उधारी, पुरवठादार देणी व FCR अहवाल" />

      {!unlocked ? <ProViewOnlyBanner feature="credits" /> : null}

      <Panel>
        <SectionHeader
          title="उपलब्ध पैसे विरुद्ध निव्वळ नफा"
          sub="रोख व बँक शिल्लक आणि एकूण नफा यांची स्वतंत्र मांडणी"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-primary/25 bg-tint-green/60 p-4">
            <div className="text-xs font-bold text-primary">
              उपलब्ध पैसे (Cash + Bank/UPI)
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-primary">
              {fmtRupee(bal.totalAvailable)}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-foreground">
              <div className="rounded-xl bg-card px-2.5 py-1.5">
                <div className="text-[11px] text-muted-foreground">रोख शिल्लक</div>
                <div className="font-bold tabular-nums">{fmtRupee(bal.cashBalance)}</div>
              </div>
              <div className="rounded-xl bg-card px-2.5 py-1.5">
                <div className="text-[11px] text-muted-foreground">बँक / UPI</div>
                <div className="font-bold tabular-nums">{fmtRupee(bal.bankBalance)}</div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-gold/50 bg-tint-amber/40 p-4">
            <div className="text-xs font-bold text-tint-amber-ink">
              निव्वळ नफा (Sales - Expenses)
            </div>
            <div
              className={cn(
                "mt-1 font-display text-2xl font-extrabold tabular-nums",
                overallAcc.profit < 0 ? "text-destructive" : "text-foreground",
              )}
            >
              {fmtRupee(overallAcc.profit)}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-foreground">
              <div className="rounded-xl bg-card px-2.5 py-1.5">
                <div className="text-[11px] text-muted-foreground">एकूण विक्री</div>
                <div className="font-bold tabular-nums">{fmtRupee(overallAcc.revenue)}</div>
              </div>
              <div className="rounded-xl bg-card px-2.5 py-1.5">
                <div className="text-[11px] text-muted-foreground">एकूण खर्च</div>
                <div className="font-bold tabular-nums">{fmtRupee(overallAcc.expenses)}</div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-3 rounded-xl border border-dashed bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          <strong>महत्त्वाची टीप:</strong> सुरुवातीची रोख/बँक शिल्लक, ग्राहकाकडून आलेली जुनी उधारी, पुरवठादारांना दिलेले बाकी पैसे आणि स्वतःचे पैसे हस्तांतरण (रोख ↔ बँक/UPI) यामुळे फक्त <strong>उपलब्ध पैसे</strong> बदलतात. <strong>निव्वळ नफा</strong> हा केवळ एकूण विक्री वजा एकूण खर्च यावरून मोजला जातो.
        </p>
      </Panel>

      <section className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-card">
        <div className="corner-blob bg-primary-foreground/10" />
        <div className="relative grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-primary-foreground/80">ग्राहक उधारी (येणे बाकी)</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums">
              {fmtRupee(pendingCredit(d))}
            </p>
            <Link
              to="/credits"
              className="mt-1 inline-block text-xs font-semibold text-gold hover:underline"
            >
              {d.customers.length} ग्राहक · उधारी पहा →
            </Link>
          </div>
          <div>
            <p className="text-sm text-primary-foreground/80">पुरवठादार देणी (देणे बाकी)</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums">{fmtRupee(payable)}</p>
            <Link
              to="/suppliers"
              className="mt-1 inline-block text-xs font-semibold text-gold hover:underline"
            >
              पुरवठादार देणी पहा →
            </Link>
          </div>
        </div>
        <div className="relative mt-4 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => open("sale")}
            className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            <ShoppingCart className="size-5" />
            विक्री
          </button>
          <button
            type="button"
            onClick={() => open("payment")}
            className="relative flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            {!unlocked ? <Lock className="absolute right-1.5 top-1.5 size-3 text-gold" /> : null}
            <HandCoins className="size-5" />
            जमा
          </button>
          <button
            type="button"
            onClick={() => open("expense")}
            className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            <Receipt className="size-5" />
            खर्च
          </button>
          <button
            type="button"
            onClick={() => open("customer")}
            className="relative flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            {!unlocked ? <Lock className="absolute right-1.5 top-1.5 size-3 text-gold" /> : null}
            <UserPlus className="size-5" />
            ग्राहक
          </button>
        </div>
      </section>

      <Panel>
        <SectionHeader
          title="मासिक नफा-तोटा व FCR अहवाल"
          sub={ym ? marathiMonth(ym, lang) : ""}
          right={
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="मागील महिना"
                className="grid size-8 place-items-center rounded-lg hover:bg-muted"
                onClick={() => {
                  if (!unlocked) {
                    openUpgradePrompt("monthSpan");
                    return;
                  }
                  if (ym) setYm(shiftMonth(ym, -1));
                }}
              >
                {unlocked ? <ChevronLeft className="size-4" /> : <Lock className="size-3.5 text-primary" />}
              </button>
              <button
                type="button"
                aria-label="पुढील महिना"
                className="grid size-8 place-items-center rounded-lg hover:bg-muted"
                onClick={() => {
                  if (!unlocked) {
                    openUpgradePrompt("monthSpan");
                    return;
                  }
                  if (ym) setYm(shiftMonth(ym, 1));
                }}
              >
                {unlocked ? <ChevronRight className="size-4" /> : <Lock className="size-3.5 text-primary" />}
              </button>
            </div>
          }
        />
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

        {unlocked ? (
          <div className="mt-3 rounded-2xl border bg-muted/40 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-foreground">FCR अहवाल (खाद्य कार्यक्षमता)</span>
              <span className="font-display text-base font-bold text-primary tabular-nums">
                {fcr.fcr !== null ? fmtNum(fcr.fcr) : "—"}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-card p-2">
                <div className="text-muted-foreground">खाद्य वापर</div>
                <div className="font-bold tabular-nums">{fmtKg(fcr.feedUsedKg, lang)}</div>
              </div>
              <div className="rounded-xl bg-card p-2">
                <div className="text-muted-foreground">खाद्य / 12 अंडी</div>
                <div className="font-bold tabular-nums">
                  {fcr.feedPerDozenKg !== null ? fmtKg(fcr.feedPerDozenKg, lang) : "—"}
                </div>
              </div>
              <div className="rounded-xl bg-card p-2">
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
          </div>
        ) : (
          <div className="mt-3">
            <ProLockCard feature="monthlyReport" compact />
          </div>
        )}

        <Button
          className="mt-3 w-full"
          variant={unlocked ? "soft" : "outline"}
          disabled={unlocked && !ym}
          onClick={() => {
            if (!unlocked) {
              openUpgradePrompt("pdfExport");
              return;
            }
            void monthlyPdf(d, ym);
          }}
        >
          {unlocked ? <FileDown /> : <Lock className="size-4 text-primary" />}
          <span>मासिक हिशोब PDF</span>
        </Button>
      </Panel>

      <Panel>
        <SectionHeader
          title="पुरवठादार देणी (देणे बाकी)"
          sub="खाद्य व खर्चाची बाकी देणी"
          right={
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                if (!unlocked) {
                  openUpgradePrompt("suppliers");
                  return;
                }
                open("supplierPayment");
              }}
            >
              {!unlocked ? <Lock className="size-3.5" /> : null}
              देणे जमा
            </Button>
          }
        />
        {suppliers.length === 0 ? (
          <EmptyNote>कोणत्याही पुरवठादाराचे देणे बाकी नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {suppliers.map((s) => (
              <li
                key={s.supplier}
                className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold">{s.supplier}</div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    एकूण: {fmtRupee(s.total)} · दिले: {fmtRupee(s.paid)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold tabular-nums text-destructive">
                    {fmtRupee(s.due)}
                  </span>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      if (!unlocked) {
                        openUpgradePrompt("suppliers");
                        return;
                      }
                      open("supplierPayment", { supplier: s.supplier });
                    }}
                  >
                    {!unlocked ? <Lock className="size-3.5" /> : null}
                    रक्कम द्या
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <CustomerLedgerSection />

      <Panel>
        <SectionHeader title="रोख विक्री" sub="ग्राहकाचे नाव न घेतलेली विक्री" />
        {cashSales.length === 0 ? (
          <EmptyNote>रोख विक्री नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {cashSales.map((s) => (
              <li
                key={s.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {SALE_ITEM_LABELS[s.item]} {fmtNum(s.qty)} {SALE_ITEM_UNITS[s.item]}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{formatDate(s.date)}</div>
                </div>
                <span className="text-sm font-bold tabular-nums">{fmtRupee(s.total)}</span>
                <div className="col-span-2 flex justify-end">
                  <RowActions
                    onEdit={() => open("sale", { editId: s.id })}
                    onDelete={(reason) => farm.deleteSale(s.id, reason)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        {allCashSales.length > 10 ? (
          <Button
            type="button"
            variant="soft"
            size="sm"
            className="mt-3 w-full"
            onClick={() => setShowAllCashSales((v) => !v)}
          >
            {showAllCashSales ? "कमी दाखवा" : `सर्व पहा (${fmtNum(allCashSales.length)})`}
          </Button>
        ) : null}
      </Panel>

      {transfers.length > 0 ? (
        <Panel>
          <SectionHeader title="अलीकडील स्वतःचे पैसे हस्तांतरण" sub="रोख ↔ बँक / UPI नोंदी" />
          <ul className="divide-y">
            {transfers.map((tr) => (
              <li
                key={tr.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {tr.direction === "cash_to_bank" ? "रोख → बँक / UPI" : "बँक / UPI → रोख"}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(tr.date)}
                    {tr.note ? ` · ${tr.note}` : ""}
                  </div>
                </div>
                <span className="text-sm font-bold tabular-nums">{fmtRupee(tr.amount)}</span>
                <div className="col-span-2 flex justify-end">
                  <RowActions
                    onEdit={() => open("transfer", { editId: tr.id })}
                    onDelete={(reason) => {
                      if (!unlocked) {
                        openUpgradePrompt("transferForm");
                        return;
                      }
                      farm.deleteTransfer(tr.id, reason);
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
