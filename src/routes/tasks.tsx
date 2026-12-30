import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarClock,
  Check,
  CheckCheck,
  Clock,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Syringe,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import {
  EmptyNote,
  PageTitle,
  Panel,
  SectionHeader,
  VetDisclaimer,
} from "@/components/farm/ui-bits";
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
import { pendingTasks } from "@/lib/farm/calc";
import { addDays, formatDate } from "@/lib/farm/dates";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/tasks")({
  head: () =>
    buildPageHead({
      title: "आजची कामे व आठवणी | Daily Tasks & Vaccine Reminders · GavRan Farm",
      description:
        "आजची फार्म कामे आणि लसीकरण वेळापत्रक पूर्ण करा किंवा पुढे ढकला. Manage daily poultry tasks and timely vaccination reminders.",
      path: "/tasks",
    }),
  component: TasksPage,
});

function TasksPage() {
  const d = useFarm();
  const today = useToday();
  const { open } = useForms();
  const { unlocked } = useUpgradePrompt();

  const [range, setRange] = useState<"7d" | "all">("7d");
  const [itemToDelete, setItemToDelete] = useState<{
    kind: "vaccine" | "task" | "hatch";
    id: string;
    title: string;
  } | null>(null);
  const soonDays = range === "7d" ? 7 : 365;
  const dueSoon = today ? pendingTasks(d, today, soonDays) : [];
  const customPending = (d.tasks ?? [])
    .filter((t) => !t.doneDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const customDone = (d.tasks ?? [])
    .filter((t) => Boolean(t.doneDate))
    .sort((a, b) => b.doneDate.localeCompare(a.doneDate));
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";
  const shown =
    range === "all"
      ? [
          ...dueSoon,
          ...customPending
            .filter((t) => !dueSoon.some((x) => x.kind === "task" && x.id === t.id))
            .map((t) => ({ kind: "task" as const, ...t })),
        ].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      : dueSoon;

  return (
    <div className="grid gap-5">
      <PageTitle title="आजची कामे" sub="दैनिक कामे आणि लसीकरण वेळापत्रक" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => open("task")}>
            <Plus />
            काम जोडा
          </Button>
          <Button variant={unlocked ? "soft" : "outline"} onClick={() => open("vaccine")}>
            {unlocked ? <Syringe /> : <Lock className="size-4 text-primary" />}
            <span>लस आठवण जोडा</span>
          </Button>
        </div>

        <div className="inline-flex rounded-xl border bg-card p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setRange("7d")}
            className={`rounded-lg px-3 py-1.5 transition-colors ${
              range === "7d" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            आज व 7 दिवस
          </button>
          <button
            type="button"
            onClick={() => setRange("all")}
            className={`rounded-lg px-3 py-1.5 transition-colors ${
              range === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            सर्व आगामी
          </button>
        </div>
      </div>

      <Panel>
        <SectionHeader
          title={range === "7d" ? "आज व 7 दिवसांतील कामे" : "सर्व आगामी कामे व लसीकरण"}
          sub="प्रत्येक कामापुढे पूर्ण किंवा पुढे ढकला बटण आहे"
        />
        {shown.length === 0 ? (
          <EmptyNote>
            {range === "7d"
              ? "आज किंवा पुढील 7 दिवसांत कोणतेही बाकी काम नाही."
              : "कोणतेही बाकी काम नाही."}
          </EmptyNote>
        ) : (
          <ul className="divide-y">
            {shown.map((item) => {
              const isOverdue = today ? item.dueDate < today : false;
              const baseDate = today && item.dueDate < today ? today : item.dueDate;
              const nextDate = addDays(baseDate, 1);
              return (
                <li
                  key={`${item.kind}-${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {item.title}
                      </span>
                      {item.kind === "vaccine" ? (
                        <span className="rounded-md bg-tint-amber px-1.5 py-0.5 text-[11px] font-bold text-tint-amber-ink">
                          लसीकरण{batchName(item.batchId) ? ` · ${batchName(item.batchId)}` : ""}
                        </span>
                      ) : item.kind === "hatch" ? (
                        <span className="rounded-md bg-tint-sky px-1.5 py-0.5 text-[11px] font-bold text-tint-sky-ink">
                          हॅचरी
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <CalendarClock className="size-3.5 shrink-0" />
                      <span>{formatDate(item.dueDate)}</span>
                      {isOverdue ? (
                        <span className="font-semibold text-destructive">· उशीर</span>
                      ) : null}
                      {item.note ? <span>· {item.note}</span> : null}
                    </div>
                  </div>
                  {item.kind === "hatch" ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button asChild size="sm" variant="soft">
                        <Link to="/lab">नोंद पहा</Link>
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="संपादित करा"
                        title="संपादित करा"
                        onClick={() => open("hatch", { editId: item.id })}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                        aria-label="काढा"
                        title="काढा"
                        onClick={() =>
                          setItemToDelete({
                            kind: "hatch",
                            id: item.id,
                            title: item.title,
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          const done = today || item.dueDate;
                          if (item.kind === "vaccine") farm.setVaccineDone(item.id, done);
                          else farm.setTaskDone(item.id, done);
                          toast.success("काम पूर्ण झाले");
                        }}
                      >
                        <Check />
                        पूर्ण
                      </Button>
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          if (item.kind === "vaccine") farm.postponeVaccine(item.id, nextDate);
                          else farm.postponeTask(item.id, nextDate);
                          toast.success("काम पुढे ढकलले");
                        }}
                      >
                        <Clock />
                        पुढे ढकला
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="संपादित करा"
                        onClick={() =>
                          open(item.kind === "vaccine" ? "vaccine" : "task", { editId: item.id })
                        }
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                        aria-label="काढा"
                        title="काढा"
                        onClick={() =>
                          setItemToDelete({
                            kind: item.kind === "vaccine" ? "vaccine" : "task",
                            id: item.id,
                            title: item.title,
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <VetDisclaimer />
      </Panel>

      {customDone.length > 0 ? (
        <Panel>
          <SectionHeader title="पूर्ण झालेली कामे" />
          <ul className="divide-y">
            {customDone.map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-muted-foreground line-through">
                    <CheckCheck className="size-4 shrink-0 text-primary" />
                    <span className="truncate font-medium">{t.title}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    पूर्ण तारीख: {formatDate(t.doneDate)}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => farm.setTaskDone(t.id, "")}>
                    <RotateCcw className="size-3.5" />
                    पुन्हा बाकी करा
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="संपादित करा"
                    title="संपादित करा"
                    onClick={() => open("task", { editId: t.id })}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                    aria-label="काढा"
                    title="काढा"
                    onClick={() =>
                      setItemToDelete({ kind: "task", id: t.id, title: t.title })
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <AlertDialog open={itemToDelete != null} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ही नोंद नक्की काढायची का?</AlertDialogTitle>
            <AlertDialogDescription>
              {itemToDelete?.title ? `${itemToDelete.title} · ` : ""}ही क्रिया परत आणता येणार नाही.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const target = itemToDelete;
                setItemToDelete(null);
                if (!target) return;
                if (target.kind === "vaccine") farm.deleteVaccine(target.id);
                else if (target.kind === "hatch") farm.deleteHatch(target.id);
                else farm.deleteTask(target.id);
              }}
            >
              काढा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
