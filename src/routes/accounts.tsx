import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, FileDown, HandCoins, Pencil, Phone, ShoppingCart, UserPlus } from "lucide-react";
import { RowActions } from "@/components/farm/row-actions";
import { useState } from "react";
import { useForms } from "@/components/farm/forms-context";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { accountingSummary, customerBalance, customerLedger, pendingCredit } from "@/lib/farm/calc";
import { customerBillPdf, monthlyPdf } from "@/lib/farm/pdf";
import { monthKey } from "@/lib/farm/dates";
import { useToday } from "@/lib/farm/use-today";
import { formatDate } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS, SALE_ITEM_UNITS } from "@/lib/farm/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/accounts")({
  head: () => ({
    meta: [
      { title: "हिशोब | GavRanFarm" },
      { name: "description", content: "ग्राहकांची उधारी, विक्री आणि जमा रकमेचा हिशोब." },
      { property: "og:title", content: "हिशोब | GavRanFarm" },
      { property: "og:description", content: "ग्राहकांची उधारी, विक्री आणि जमा रकमेचा हिशोब." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Accounts,
});

function Accounts() {
  const d = useFarm();
  const { open } = useForms();
  const [expanded, setExpanded] = useState<string | null>(null);
  const customers = [...d.customers].sort((a, b) => customerBalance(d, b.id) - customerBalance(d, a.id));
  const today = useToday();
  const ym = today ? monthKey(today) : "";
  const acc = accountingSummary(d, ym || undefined);
  const cashSales = d.sales.filter((s) => !s.customerId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);

  return (
    <div className="grid gap-5">
      <PageTitle title="हिशोब" sub="ग्राहकांची उधारी आणि जमा" />

      <section className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-card">
        <div className="corner-blob bg-primary-foreground/10" />
        <p className="relative text-sm text-primary-foreground/80">एकूण येणे बाकी</p>
        <p className="relative mt-1 font-display text-4xl font-bold">{fmtRupee(pendingCredit(d))}</p>
        <p className="relative mt-1 text-xs text-primary-foreground/70">{d.customers.length} ग्राहक</p>
        <div className="relative mt-4 grid grid-cols-3 gap-2">
          <button type="button" onClick={() => open("sale")} className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold">
            <ShoppingCart className="size-5" />विक्री
          </button>
          <button type="button" onClick={() => open("payment")} className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold">
            <HandCoins className="size-5" />जमा
          </button>
          <button type="button" onClick={() => open("customer")} className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold">
            <UserPlus className="size-5" />ग्राहक
          </button>
        </div>
      </section>

      <Panel>
        <SectionHeader title="या महिन्याचा हिशोब" sub={ym} />
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-tint-green p-2.5"><div className="text-xs text-muted-foreground">एकूण विक्री</div><div className="font-display font-bold">{fmtRupee(acc.revenue)}</div></div>
          <div className="rounded-2xl bg-tint-rose p-2.5"><div className="text-xs text-muted-foreground">एकूण खर्च</div><div className="font-display font-bold">{fmtRupee(acc.expenses)}</div></div>
          <div className="rounded-2xl bg-tint-amber p-2.5"><div className="text-xs text-muted-foreground">निव्वळ नफा</div><div className={cn("font-display font-bold", acc.profit < 0 && "text-destructive")}>{fmtRupee(acc.profit)}</div></div>
        </div>
        <Button className="mt-3 w-full" variant="soft" disabled={!ym} onClick={() => void monthlyPdf(d, ym)}><FileDown />मासिक हिशोब PDF</Button>
      </Panel>

      <Panel>
        <SectionHeader title="ग्राहक खाती" sub="नावावर टॅप करून सर्व व्यवहार पहा" />
        {customers.length === 0 ? (
          <EmptyNote>अजून ग्राहक नाहीत. "ग्राहक" बटणाने पहिला ग्राहक जोडा.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {customers.map((c) => {
              const bal = customerBalance(d, c.id);
              const isOpen = expanded === c.id;
              const ledger = [
                ...d.sales.filter((s) => s.customerId === c.id).map((s) => ({
                  id: s.id, date: s.date,
                  text: `${SALE_ITEM_LABELS[s.item]} ${fmtNum(s.qty)} ${SALE_ITEM_UNITS[s.item]} × ₹${fmtNum(s.rate)}`,
                  amount: s.total - s.paid, sub: `एकूण ${fmtRupee(s.total)} · दिले ${fmtRupee(s.paid)}`,
                  edit: () => open("sale", { editId: s.id }), remove: () => farm.deleteSale(s.id),
                })),
                ...d.payments.filter((p) => p.customerId === c.id).map((p) => ({
                  id: p.id, date: p.date, text: "जमा रक्कम", amount: -p.amount, sub: p.note,
                  edit: () => open("payment", { editId: p.id }), remove: () => farm.deletePayment(p.id),
                })),
              ].sort((a, b) => b.date.localeCompare(a.date));
              return (
                <li key={c.id} className="py-2">
                  <button type="button" className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 py-1 text-left" onClick={() => setExpanded(isOpen ? null : c.id)}>
                    <span className="grid size-10 place-items-center rounded-full bg-tint-lilac font-display font-bold text-tint-lilac-ink">{c.name.slice(0, 1)}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{c.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{[c.village, c.phone].filter(Boolean).join(" · ") || "माहिती नाही"}</span>
                    </span>
                    <span className={cn("font-display font-bold", bal > 0 ? "text-destructive" : "text-success")}>{fmtRupee(bal)}</span>
                    <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                  </button>
                  {isOpen ? (
                    <div className="mt-2 rounded-2xl bg-muted p-3">
                      {(() => { const l = customerLedger(d, c.id); return (
                        <div className="mb-2 grid grid-cols-3 gap-2 text-center text-xs">
                          <div><div className="text-muted-foreground">एकूण बिल</div><div className="font-bold">{fmtRupee(l.total)}</div></div>
                          <div><div className="text-muted-foreground">जमा</div><div className="font-bold text-success">{fmtRupee(l.paid)}</div></div>
                          <div><div className="text-muted-foreground">येणे बाकी</div><div className="font-bold text-destructive">{fmtRupee(l.due)}</div></div>
                        </div>); })()}
                      <div className="mb-2 flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => open("payment", { customerId: c.id })}>रक्कम जमा करा</Button>
                        <Button size="sm" variant="soft" onClick={() => void customerBillPdf(d, c.id)}><FileDown />PDF डाउनलोड करा</Button>
                        <Button size="sm" variant="soft" onClick={() => open("sale", { customerId: c.id })}>विक्री नोंद</Button>
                        {c.phone ? (
                          <Button size="sm" variant="soft" asChild>
                            <a href={`tel:${c.phone}`}><Phone />फोन</a>
                          </Button>
                        ) : null}
                        <Button size="sm" variant="soft" onClick={() => open("customer", { editId: c.id })}><Pencil />संपादित करा</Button>
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => window.confirm(`${c.name} आणि त्यांचे सर्व व्यवहार काढायचे?`) && farm.deleteCustomer(c.id)}>
                          काढा
                        </Button>
                      </div>
                      {ledger.length === 0 ? (
                        <p className="text-xs text-muted-foreground">अजून व्यवहार नाही.</p>
                      ) : (
                        <ul className="divide-y divide-border">
                          {ledger.map((l) => (
                            <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2">
                              <div className="min-w-0">
                                <div className="truncate text-sm font-medium">{l.text}</div>
                                <div className="truncate text-xs text-muted-foreground">{formatDate(l.date)}{l.sub ? ` · ${l.sub}` : ""}</div>
                              </div>
                              <span className={cn("text-sm font-bold", l.amount > 0 ? "text-destructive" : "text-success")}>
                                {l.amount > 0 ? "+" : "−"}{fmtRupee(Math.abs(l.amount))}
                              </span>
                              <div className="col-span-2 flex justify-end">
                                <RowActions onEdit={l.edit} onDelete={l.remove} confirmText="हा व्यवहार काढायचा?" />
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="रोख विक्री" sub="ग्राहकाचे नाव न घेतलेली विक्री" />
        {cashSales.length === 0 ? (
          <EmptyNote>रोख विक्री नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {cashSales.map((s) => (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{SALE_ITEM_LABELS[s.item]} {fmtNum(s.qty)} {SALE_ITEM_UNITS[s.item]}</div>
                  <div className="truncate text-xs text-muted-foreground">{formatDate(s.date)}</div>
                </div>
                <span className="text-sm font-bold">{fmtRupee(s.total)}</span>
                <div className="col-span-2 flex justify-end">
                  <RowActions onEdit={() => open("sale", { editId: s.id })} onDelete={() => farm.deleteSale(s.id)} confirmText="ही विक्री काढायची?" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
