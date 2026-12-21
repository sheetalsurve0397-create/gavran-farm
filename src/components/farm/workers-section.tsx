import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  IndianRupee,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyNote, Panel, SectionHeader } from "@/components/farm/ui-bits";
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
import { totalWorkerDue, workerSummaries } from "@/lib/farm/calc";
import { formatDate, marathiMonth, monthKey } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import type { WorkerEntryKind, WorkerSalaryMode } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

const ENTRY_LABELS: Record<WorkerEntryKind, string> = {
  present: "हजर",
  absent: "गैरहजर",
  advance: "उचल",
  salary: "पगार",
};

export function WorkersSection() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const [ym, setYm] = useState("");
  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [salaryMode, setSalaryMode] = useState<WorkerSalaryMode>("monthly");
  const [rate, setRate] = useState("");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [payWorkerId, setPayWorkerId] = useState<string | null>(null);
  const [payKind, setPayKind] = useState<"advance" | "salary">("advance");
  const [payAmount, setPayAmount] = useState("");
  const [payNote, setPayNote] = useState("");

  const [deleteWorkerId, setDeleteWorkerId] = useState<string | null>(null);
  const [deleteEntryId, setDeleteEntryId] = useState<string | null>(null);

  const list = workerSummaries(d, ym || undefined);
  const totalDue = totalWorkerDue(d, ym || undefined);
  const totalPresent = list.reduce((a, b) => a + b.presentDays, 0);

  const markAttendance = (workerId: string, kind: "present" | "absent") => {
    if (!today) return;
    const already = (d.workerEntries ?? []).find(
      (e) =>
        e.workerId === workerId &&
        e.date === today &&
        (e.kind === "present" || e.kind === "absent"),
    );
    if (already) {
      if (already.kind === kind) {
        toast.info(`आज आधीच "${ENTRY_LABELS[kind]}" नोंदलेले आहे`);
        return;
      }
      farm.deleteWorkerEntry(already.id);
    }
    farm.addWorkerEntry({
      workerId,
      date: today,
      kind,
      amount: 0,
      note: "",
    });
    toast.success(`आजची हजेरी: ${ENTRY_LABELS[kind]}`);
  };

  return (
    <Panel>
      <SectionHeader
        title="कामगार हजेरी आणि उचल"
        sub="हजेरी, उचल व महिन्याचा पगार हिशोब"
        right={
          <Button size="sm" variant="soft" onClick={() => setAdding((v) => !v)}>
            <Plus />
            कामगार जोडा
          </Button>
        }
      />

      {adding ? (
        <form
          className="mb-4 grid gap-2.5 rounded-2xl border bg-muted/40 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            const r = Number(rate);
            if (!name.trim() || !Number.isFinite(r) || r <= 0) {
              toast.error("कामगाराचे नाव आणि पगार/रोजंदारी भरा");
              return;
            }
            farm.addWorker({
              name: name.trim(),
              phone: phone.trim(),
              salaryMode,
              rate: r,
              note: "",
            });
            setName("");
            setPhone("");
            setRate("");
            setAdding(false);
            toast.success("कामगार जोडला");
          }}
        >
          <input
            className="field"
            placeholder="कामगाराचे नाव"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              className="field"
              value={salaryMode}
              onChange={(e) => setSalaryMode(e.target.value as WorkerSalaryMode)}
            >
              <option value="monthly">मासिक पगार</option>
              <option value="daily">रोजंदारी (प्रति दिवस)</option>
            </select>
            <input
              className="field"
              type="number"
              inputMode="decimal"
              min="1"
              placeholder={salaryMode === "monthly" ? "पगार (₹)" : "रोजंदारी (₹)"}
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <input
            className="field"
            type="tel"
            placeholder="मोबाईल नंबर (ऐच्छिक)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="soft" onClick={() => setAdding(false)}>
              रद्द करा
            </Button>
            <Button type="submit">
              <Check />
              जतन करा
            </Button>
          </div>
        </form>
      ) : null}

      <div className="mb-3 flex items-center justify-between rounded-xl border bg-muted/30 px-2 py-1">
        <button
          type="button"
          aria-label="मागील महिना"
          className="grid size-8 place-items-center rounded-lg hover:bg-muted"
          onClick={() => ym && setYm(shiftMonth(ym, -1))}
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-sm font-bold">{ym ? marathiMonth(ym, lang) : ""}</span>
        <button
          type="button"
          aria-label="पुढील महिना"
          className="grid size-8 place-items-center rounded-lg hover:bg-muted"
          onClick={() => ym && setYm(shiftMonth(ym, 1))}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      {list.length > 0 ? (
        <div className="mb-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-muted/60 p-2">
            <div className="text-[11px] text-muted-foreground">कामगार</div>
            <div className="font-display text-sm font-extrabold">{fmtNum(list.length)}</div>
          </div>
          <div className="rounded-xl bg-tint-green/60 p-2">
            <div className="text-[11px] text-tint-green-ink">एकूण हजर</div>
            <div className="font-display text-sm font-extrabold text-tint-green-ink">
              {fmtNum(totalPresent)} दिवस
            </div>
          </div>
          <div className="rounded-xl bg-tint-amber/60 p-2">
            <div className="text-[11px] text-tint-amber-ink">देणे बाकी</div>
            <div className="min-w-0 break-words font-display text-sm font-extrabold text-tint-amber-ink">
              {fmtRupee(totalDue)}
            </div>
          </div>
        </div>
      ) : null}

      {list.length === 0 ? (
        <EmptyNote>
          <Users className="mx-auto mb-1 size-6 opacity-50" />
          अजून कोणताही कामगार जोडलेला नाही. वरच्या "कामगार जोडा" बटणाने सुरू करा.
        </EmptyNote>
      ) : (
        <ul className="grid gap-3">
          {list.map((row) => {
            const w = row.worker;
            const expanded = expandedId === w.id;
            const paying = payWorkerId === w.id;
            const todayMark = today
              ? row.entries.find(
                  (e) => e.date === today && (e.kind === "present" || e.kind === "absent"),
                )?.kind
              : undefined;

            return (
              <li key={w.id} className="rounded-2xl border border-card-line bg-background p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold text-primary">{w.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {w.salaryMode === "monthly"
                        ? `मासिक ${fmtRupee(w.rate)}`
                        : `रोजंदारी ${fmtRupee(w.rate)}/दिवस`}
                      {w.phone ? ` · ${w.phone}` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-muted-foreground">देणे बाकी</div>
                    <div className="font-display text-sm font-extrabold text-destructive">
                      {fmtRupee(row.due)}
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>हजर: {fmtNum(row.presentDays)}</span>
                  <span>गैरहजर: {fmtNum(row.absentDays)}</span>
                  <span>उचल: {fmtRupee(row.advances)}</span>
                  <span>पगार दिला: {fmtRupee(row.salaryPaid)}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={todayMark === "present" ? "default" : "soft"}
                    onClick={() => markAttendance(w.id, "present")}
                  >
                    <UserCheck />
                    आज हजर
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={todayMark === "absent" ? "destructive" : "soft"}
                    onClick={() => markAttendance(w.id, "absent")}
                  >
                    <UserX />
                    गैरहजर
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPayWorkerId(paying ? null : w.id);
                      setPayKind("advance");
                      setPayAmount("");
                      setPayNote("");
                    }}
                  >
                    <IndianRupee />
                    उचल / पगार
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setExpandedId(expanded ? null : w.id)}
                  >
                    {expanded ? <ChevronUp /> : <ChevronDown />}
                    नोंदी ({fmtNum(row.entries.length)})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label="कामगार काढा"
                    className="ml-auto text-destructive"
                    onClick={() => setDeleteWorkerId(w.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>

                {paying ? (
                  <form
                    className="mt-3 grid gap-2 rounded-xl border bg-muted/40 p-2.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const amt = Number(payAmount);
                      if (!Number.isFinite(amt) || amt <= 0) {
                        toast.error("रक्कम भरा");
                        return;
                      }
                      farm.addWorkerEntry({
                        workerId: w.id,
                        date: today || new Date().toISOString().slice(0, 10),
                        kind: payKind,
                        amount: amt,
                        note: payNote.trim(),
                      });
                      setPayWorkerId(null);
                      setPayAmount("");
                      setPayNote("");
                      toast.success(`${ENTRY_LABELS[payKind]} नोंदवले`);
                    }}
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {(["advance", "salary"] as const).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setPayKind(k)}
                          className={`rounded-lg border px-2 py-1.5 text-xs font-bold ${
                            payKind === k
                              ? "border-pine bg-pine text-pine-foreground"
                              : "bg-background text-foreground"
                          }`}
                        >
                          {ENTRY_LABELS[k]}
                        </button>
                      ))}
                    </div>
                    <input
                      className="field"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      placeholder="रक्कम (₹)"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      autoFocus
                    />
                    <input
                      className="field"
                      placeholder="टीप (ऐच्छिक)"
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" size="sm" variant="soft" onClick={() => setPayWorkerId(null)}>
                        रद्द करा
                      </Button>
                      <Button type="submit" size="sm">
                        जतन करा
                      </Button>
                    </div>
                  </form>
                ) : null}

                {expanded ? (
                  <div className="mt-3 border-t pt-2">
                    {row.entries.length === 0 ? (
                      <p className="text-xs text-muted-foreground">या महिन्यात नोंदी नाहीत.</p>
                    ) : (
                      <ul className="divide-y">
                        {row.entries.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-2 py-1.5 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-bold">{ENTRY_LABELS[entry.kind]}</span>
                              <span className="text-muted-foreground">
                                {" "}
                                · {formatDate(entry.date)}
                                {entry.amount > 0 ? ` · ${fmtRupee(entry.amount)}` : ""}
                                {entry.note ? ` · ${entry.note}` : ""}
                              </span>
                            </div>
                            <button
                              type="button"
                              aria-label="नोंद काढा"
                              className="rounded-lg p-1 text-destructive hover:bg-tint-rose"
                              onClick={() => setDeleteEntryId(entry.id)}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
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
        open={deleteWorkerId !== null}
        onOpenChange={(open) => !open && setDeleteWorkerId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>कामगार आणि त्याच्या सर्व नोंदी काढायच्या?</AlertDialogTitle>
            <AlertDialogDescription>हे परत आणता येणार नाही.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteWorkerId) {
                  farm.deleteWorker(deleteWorkerId);
                  toast.success("कामगार काढला");
                }
                setDeleteWorkerId(null);
              }}
            >
              काढा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteEntryId !== null}
        onOpenChange={(open) => !open && setDeleteEntryId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ही नोंद काढायची?</AlertDialogTitle>
            <AlertDialogDescription>हजेरी किंवा उचल नोंद हटवली जाईल.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteEntryId) {
                  farm.deleteWorkerEntry(deleteEntryId);
                  toast.success("नोंद काढली");
                }
                setDeleteEntryId(null);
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
