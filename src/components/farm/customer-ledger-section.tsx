import { ChevronDown, FileDown, Lock, MessageCircle, Pencil, Phone, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForms } from "@/components/farm/forms-context";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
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
import { customerBalance, customerLedger } from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { customerBillPdf } from "@/lib/farm/pdf";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS, SALE_ITEM_UNITS } from "@/lib/farm/types";
import { cn } from "@/lib/utils";

export function CustomerLedgerSection() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<{ id: string; name: string } | null>(null);
  const guardCredit = (fn: () => void) => {
    if (!unlocked) {
      openUpgradePrompt("credits");
      return;
    }
    fn();
  };
  const customers = [...d.customers].sort(
    (a, b) => customerBalance(d, b.id) - customerBalance(d, a.id),
  );

  return (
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
              ...d.sales
                .filter((s) => s.customerId === c.id)
                .map((s) => ({
                  id: s.id,
                  date: s.date,
                  text: `${SALE_ITEM_LABELS[s.item]} ${fmtNum(s.qty)} ${SALE_ITEM_UNITS[s.item]} × ₹${fmtNum(s.rate)}`,
                  amount: s.total - s.paid,
                  sub: `एकूण ${fmtRupee(s.total)} · दिले ${fmtRupee(s.paid)}`,
                  edit: () => guardCredit(() => open("sale", { editId: s.id })),
                  remove: (reason?: string) => guardCredit(() => farm.deleteSale(s.id, reason)),
                })),
              ...d.payments
                .filter((p) => p.customerId === c.id)
                .map((p) => ({
                  id: p.id,
                  date: p.date,
                  text: "जमा रक्कम",
                  amount: -p.amount,
                  sub: p.note,
                  edit: () => guardCredit(() => open("payment", { editId: p.id })),
                  remove: (reason?: string) => guardCredit(() => farm.deletePayment(p.id, reason)),
                })),
            ].sort((a, b) => b.date.localeCompare(a.date));

            const summary = customerLedger(d, c.id);

            return (
              <li key={c.id} className="py-2">
                <button
                  type="button"
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 py-1 text-left"
                  onClick={() => setExpanded(isOpen ? null : c.id)}
                >
                  <span className="grid size-10 place-items-center rounded-full bg-tint-lilac font-display font-bold text-tint-lilac-ink">
                    {c.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{c.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {[c.village, c.phone].filter(Boolean).join(" · ") || "माहिती नाही"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "font-display font-bold tabular-nums",
                      bal > 0 ? "text-destructive" : "text-success",
                    )}
                  >
                    {fmtRupee(bal)}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 text-muted-foreground transition-transform",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
                {isOpen ? (
                  <div className="mt-2 rounded-2xl bg-muted p-3">
                    <div className="mb-2 grid grid-cols-3 gap-2 text-center text-xs">
                      <div>
                        <div className="text-muted-foreground">एकूण बिल</div>
                        <div className="font-bold tabular-nums">{fmtRupee(summary.total)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">जमा</div>
                        <div className="font-bold tabular-nums text-success">
                          {fmtRupee(summary.paid)}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">येणे बाकी</div>
                        <div className="font-bold tabular-nums text-destructive">
                          {fmtRupee(summary.due)}
                        </div>
                      </div>
                    </div>
                    <div className="mb-2 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        onClick={() => guardCredit(() => open("payment", { customerId: c.id }))}
                      >
                        {!unlocked ? <Lock className="size-3.5" /> : null}
                        रक्कम जमा करा
                      </Button>
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          if (!unlocked) {
                            openUpgradePrompt("pdfExport");
                            return;
                          }
                          void customerBillPdf(d, c.id);
                        }}
                      >
                        {unlocked ? <FileDown /> : <Lock className="size-3.5" />}
                        PDF डाउनलोड करा
                      </Button>
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => open("sale", { customerId: c.id })}
                      >
                        विक्री नोंद
                      </Button>
                      {c.phone ? (
                        <Button size="sm" variant="soft" asChild>
                          <a href={`tel:${c.phone}`}>
                            <Phone />
                            फोन
                          </a>
                        </Button>
                      ) : null}
                      {c.phone && summary.due > 0 ? (
                        <Button
                          size="sm"
                          className="bg-[#1f5a2e] text-white hover:bg-[#184724]"
                          asChild
                        >
                          <a
                            href={`https://wa.me/${(() => {
                              const digits = c.phone.replace(/\D/g, "").slice(-10);
                              return digits.length === 10 ? `91${digits}` : c.phone.replace(/\D/g, "");
                            })()}?text=${encodeURIComponent(
                              `नमस्कार ${c.name},\n${d.settings.farmName?.trim() || "GavRan Farm"} कडील तुमची येणे बाकी रक्कम ${fmtRupee(summary.due)} आहे.\nएकूण बिल: ${fmtRupee(summary.total)} · जमा: ${fmtRupee(summary.paid)}\nकृपया शक्य तितक्या लवकर रक्कम जमा करावी.\nधन्यवाद!`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageCircle />
                            WhatsApp आठवण
                          </a>
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => guardCredit(() => open("customer", { editId: c.id }))}
                      >
                        {unlocked ? <Pencil /> : <Lock className="size-3.5" />}
                        संपादित करा
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:bg-tint-rose hover:text-destructive"
                        onClick={() =>
                          guardCredit(() => setCustomerToDelete({ id: c.id, name: c.name }))
                        }
                      >
                        <Trash2 />
                        काढा
                      </Button>
                    </div>
                    {ledger.length === 0 ? (
                      <p className="text-xs text-muted-foreground">अजून व्यवहार नाही.</p>
                    ) : (
                      <ul className="divide-y divide-border">
                        {ledger.map((l) => (
                          <li
                            key={l.id}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium">{l.text}</div>
                              <div className="truncate text-xs text-muted-foreground">
                                {formatDate(l.date)}
                                {l.sub ? ` · ${l.sub}` : ""}
                              </div>
                            </div>
                            <span
                              className={cn(
                                "text-sm font-bold tabular-nums",
                                l.amount > 0 ? "text-destructive" : "text-success",
                              )}
                            >
                              {l.amount > 0 ? "+" : "−"}
                              {fmtRupee(Math.abs(l.amount))}
                            </span>
                            <div className="col-span-2 flex justify-end">
                              <RowActions
                                onEdit={l.edit}
                                onDelete={l.remove}
                              />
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

      <AlertDialog
        open={customerToDelete != null}
        onOpenChange={(open) => !open && setCustomerToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ही नोंद नक्की काढायची का?</AlertDialogTitle>
            <AlertDialogDescription>
              {customerToDelete
                ? `${customerToDelete.name} आणि त्यांचे सर्व व्यवहार काढले जातील. ही क्रिया परत आणता येणार नाही.`
                : "ही क्रिया परत आणता येणार नाही."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const target = customerToDelete;
                setCustomerToDelete(null);
                if (target) farm.deleteCustomer(target.id);
              }}
            >
              काढा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}
