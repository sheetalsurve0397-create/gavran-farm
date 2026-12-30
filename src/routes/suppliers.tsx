import { createFileRoute } from "@tanstack/react-router";
import { HandCoins, Lock, Plus, Receipt, Wheat } from "lucide-react";
import { useForms } from "@/components/farm/forms-context";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { RowActions } from "@/components/farm/row-actions";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { pendingPayable, supplierLedgers } from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { cn } from "@/lib/utils";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/suppliers")({
  head: () =>
    buildPageHead({
      title: "पुरवठादार देणी | Supplier Dues & Payments · GavRan Farm",
      description:
        "खाद्य पुरवठादार व इतर खर्चाचे देणे बाकी आणि दिलेली रक्कम नोंद. Track feed supplier dues, expenses & outgoing payments.",
      path: "/suppliers",
    }),
  component: SuppliersPage,
});

function SuppliersPage() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const guardSupplier = (fn: () => void) => {
    if (!unlocked) {
      openUpgradePrompt("suppliers");
      return;
    }
    fn();
  };

  const payable = pendingPayable(d);
  const suppliers = supplierLedgers(d);
  const expenses = [...(d.expenses ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const payments = [...(d.supplierPayments ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="grid gap-5">
      <PageTitle title="पुरवठादार देणी" sub="खाद्य, औषध व इतर खर्चाचे देणे बाकी" />
      {!unlocked ? <ProViewOnlyBanner feature="suppliers" /> : null}

      <section className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-card">
        <div className="corner-blob bg-primary-foreground/10" />
        <p className="relative text-sm text-primary-foreground/80">एकूण देणे बाकी</p>
        <p className="relative mt-1 font-display text-4xl font-bold tabular-nums">
          {fmtRupee(payable)}
        </p>
        <p className="relative mt-1 text-xs text-primary-foreground/70">
          {suppliers.length} पुरवठादार
        </p>
        <div className="relative mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => guardSupplier(() => open("supplierPayment"))}
            className="relative flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            {!unlocked ? <Lock className="absolute right-2 top-2 size-3 text-gold" /> : null}
            <HandCoins className="size-5" />
            देणे जमा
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
            onClick={() => open("feed")}
            className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            <Wheat className="size-5" />
            खाद्य खरेदी
          </button>
        </div>
      </section>

      <Panel>
        <SectionHeader
          title="पुरवठादार खाती"
          right={
            <Button
              size="sm"
              variant="soft"
              onClick={() => guardSupplier(() => open("supplierPayment"))}
            >
              {unlocked ? <Plus /> : <Lock className="size-3.5" />}
              रक्कम द्या
            </Button>
          }
        />
        {suppliers.length === 0 ? (
          <EmptyNote>अजून पुरवठादार नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {suppliers.map((s) => (
              <li
                key={s.supplier}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{s.supplier}</div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    एकूण: {fmtRupee(s.total)} · दिले: {fmtRupee(s.paid)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-display font-bold tabular-nums",
                      s.due > 0 ? "text-destructive" : "text-success",
                    )}
                  >
                    {fmtRupee(s.due)}
                  </span>
                  {s.due > 0 ? (
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() =>
                        guardSupplier(() => open("supplierPayment", { supplier: s.supplier }))
                      }
                    >
                      {!unlocked ? <Lock className="size-3.5" /> : null}
                      रक्कम द्या
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader
          title="खर्च नोंदी"
          right={
            <Button size="sm" variant="soft" onClick={() => open("expense")}>
              <Plus />
              खर्च
            </Button>
          }
        />
        {expenses.length === 0 ? (
          <EmptyNote>अजून इतर खर्च नोंदलेला नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {expenses.map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {e.title} · <span className="tabular-nums">{fmtRupee(e.amount)}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(e.date)} · {e.category}
                    {e.supplier ? ` · ${e.supplier}` : ""}
                    {e.amount - e.paid > 0 ? ` · बाकी ${fmtRupee(e.amount - e.paid)}` : ""}
                  </div>
                </div>
                <RowActions
                  onEdit={() => open("expense", { editId: e.id })}
                  onDelete={(reason) => farm.deleteExpense(e.id, reason)}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {payments.length > 0 ? (
        <Panel>
          <SectionHeader title="पुरवठादारांना दिलेली रक्कम" />
          <ul className="divide-y">
            {payments.map((sp) => (
              <li key={sp.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <div className="truncate font-semibold">
                    {sp.supplier} · <span className="tabular-nums">{fmtRupee(sp.amount)}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(sp.date)}
                    {sp.note ? ` · ${sp.note}` : ""}
                  </div>
                </div>
                <RowActions
                  onEdit={() => guardSupplier(() => open("supplierPayment", { editId: sp.id }))}
                  onDelete={(reason) => guardSupplier(() => farm.deleteSupplierPayment(sp.id, reason))}
                />
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
