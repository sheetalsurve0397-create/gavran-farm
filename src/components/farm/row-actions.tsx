import { Pencil, Trash2 } from "lucide-react";

/** Edit (संपादित करा) + delete buttons shown on every saved record */
export function RowActions({ onEdit, onDelete, confirmText = "ही नोंद काढायची?" }: { onEdit: () => void; onDelete?: () => void; confirmText?: string }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={onEdit}
        aria-label="संपादित करा"
        className="inline-flex h-9 items-center gap-1 rounded-xl bg-secondary px-2.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent"
      >
        <Pencil className="size-3.5" />
        संपादित करा
      </button>
      {onDelete ? (
        <button
          type="button"
          aria-label="काढा"
          onClick={() => window.confirm(confirmText) && onDelete()}
          className="grid size-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
