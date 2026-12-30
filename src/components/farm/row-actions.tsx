import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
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

/** Edit (संपादित करा) + delete buttons shown on every saved record */
export function RowActions({
  onEdit,
  onDelete,
  confirmText = "ही नोंद नक्की काढायची का?",
}: {
  onEdit: () => void;
  onDelete?: (reason?: string) => void;
  confirmText?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={onEdit}
        aria-label="संपादित करा"
        title="संपादित करा"
        className="inline-flex h-9 items-center gap-1 rounded-xl bg-secondary px-2.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent"
      >
        <Pencil className="size-3.5" />
        संपादित करा
      </button>
      {onDelete ? (
        <>
          <button
            type="button"
            aria-label="काढा"
            title="काढा"
            onClick={() => {
              setReason("");
              setConfirmOpen(true);
            }}
            className="grid size-9 place-items-center rounded-xl border border-transparent text-destructive/80 transition-colors hover:border-destructive/20 hover:bg-tint-rose hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{confirmText}</AlertDialogTitle>
                <AlertDialogDescription>
                  ही नोंद काढल्याची माहिती दुरुस्ती इतिहासात नोंदवली जाईल.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <label className="grid gap-1 text-left">
                <span className="text-xs font-semibold text-foreground">
                  रद्द / दुरुस्तीचे कारण (ऐच्छिक)
                </span>
                <input
                  className="field"
                  placeholder="उदा. चुकीची तारीख / दुबार नोंद"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </label>
              <AlertDialogFooter>
                <AlertDialogCancel>रद्द</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => {
                    const cleanReason = reason.trim() || undefined;
                    setConfirmOpen(false);
                    setReason("");
                    onDelete(cleanReason);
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
  );
}
