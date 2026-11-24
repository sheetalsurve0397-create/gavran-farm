import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(size, i <= Math.round(value) ? "fill-gold text-gold-deep" : "text-border")} />
      ))}
    </span>
  );
}

export function StarPicker({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i}/5`}
          onClick={() => onChange(i)}
          className="grid size-11 place-items-center rounded-xl bg-muted transition-transform active:scale-95"
        >
          <Star className={cn("size-6", i <= value ? "fill-gold text-gold-deep" : "text-muted-foreground")} />
        </button>
      ))}
    </div>
  );
}
