import { Check, Pencil, Syringe, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { vaccineStatus, type VaccineStatus } from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { farm, useFarm } from "@/lib/farm/store";
import type { VaccineDose } from "@/lib/farm/types";
import { cn } from "@/lib/utils";
import { useForms } from "./forms-context";
import { useUpgradePrompt } from "./upgrade-prompt";

const STATUS: Record<VaccineStatus, { label: string; cls: string }> = {
  done: { label: "दिली", cls: "bg-tint-green text-tint-green-ink" },
  overdue: { label: "उशीर", cls: "bg-tint-rose text-tint-rose-ink" },
  today: { label: "आज", cls: "bg-tint-amber text-tint-amber-ink" },
  soon: { label: "लवकरच", cls: "bg-tint-amber text-tint-amber-ink" },
  later: { label: "पुढे", cls: "bg-muted text-muted-foreground" },
};

export function VaccineRow({
  v,
  today,
  showBatch = false,
  allowDelete = false,
  guardPro = false,
}: {
  v: VaccineDose;
  today: string;
  showBatch?: boolean;
  allowDelete?: boolean;
  guardPro?: boolean;
}) {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const status = today ? vaccineStatus(v, today) : "later";
  const s = STATUS[status];
  const batch = d.batches.find((b) => b.id === v.batchId);
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
      <span className={cn("grid size-9 place-items-center rounded-xl", s.cls)}>
        <Syringe className="size-4" />
      </span>
      <div className="min-w-0">
        <div
          className={cn(
            "truncate text-sm font-semibold",
            v.doneDate && "text-muted-foreground line-through",
          )}
        >
          {v.name}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          {showBatch && batch ? `${batch.name} · ` : ""}
          {v.doneDate ? `दिली: ${formatDate(v.doneDate)}` : `तारीख: ${formatDate(v.dueDate)}`}
          {" · "}
          <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-bold", s.cls)}>
            {s.label}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={v.doneDate ? "पुन्हा बाकी करा" : "लस दिली"}
          onClick={() => {
            if (guardPro && !unlocked) {
              openUpgradePrompt("batches");
              return;
            }
            farm.setVaccineDone(v.id, v.doneDate ? "" : today);
            if (!v.doneDate) toast.success(`${v.name} - दिली म्हणून नोंद`);
          }}
          className={cn(
            "grid size-9 place-items-center rounded-xl border transition-colors",
            v.doneDate
              ? "border-transparent bg-primary text-primary-foreground"
              : "bg-card text-primary hover:bg-secondary",
          )}
        >
          <Check className="size-4" />
        </button>
        {allowDelete ? (
          <button
            type="button"
            aria-label="संपादित करा"
            onClick={() => {
              if (guardPro && !unlocked) {
                openUpgradePrompt("batches");
                return;
              }
              open("vaccine", { editId: v.id });
            }}
            className="grid size-9 place-items-center rounded-xl bg-secondary text-secondary-foreground hover:bg-accent"
          >
            <Pencil className="size-4" />
          </button>
        ) : null}
        {allowDelete ? (
          <>
            <button
              type="button"
              aria-label="आठवण काढा"
              title="काढा"
              onClick={() => {
                if (guardPro && !unlocked) {
                  openUpgradePrompt("batches");
                  return;
                }
                setConfirmOpen(true);
              }}
              className="grid size-9 place-items-center rounded-xl text-destructive/80 hover:bg-tint-rose hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>ही नोंद नक्की काढायची का?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {v.name} · ही क्रिया परत आणता येणार नाही.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>रद्द</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => {
                      setConfirmOpen(false);
                      farm.deleteVaccine(v.id);
                    }}
                  >
                    काढा
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        ) : null}
      </div>
    </li>
  );
}
