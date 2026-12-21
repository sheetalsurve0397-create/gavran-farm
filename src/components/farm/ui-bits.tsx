import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useTranslationReady } from "@/lib/i18n";

export type Tint = "green" | "amber" | "sky" | "lilac" | "rose";

const TINT_BG: Record<Tint, string> = {
  green: "bg-tint-green",
  amber: "bg-tint-amber",
  sky: "bg-tint-sky",
  lilac: "bg-tint-lilac",
  rose: "bg-tint-rose",
};
const TINT_INK: Record<Tint, string> = {
  green: "text-tint-green-ink",
  amber: "text-tint-amber-ink",
  sky: "text-tint-sky-ink",
  lilac: "text-tint-lilac-ink",
  rose: "text-tint-rose-ink",
};

export function tintClasses(t: Tint) {
  return { bg: TINT_BG[t], ink: TINT_INK[t] };
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tint,
  sub,
  featured,
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  tint: Tint;
  sub?: string;
  featured?: boolean;
}) {
  const colors = tintClasses(tint);
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-4 shadow-card",
        featured ? "border-pine bg-pine text-pine-foreground" : "border-card-line bg-card",
      )}
    >
      <div className="relative flex items-start justify-between gap-2">
        <span
          className={cn(
            "text-sm font-medium",
            featured ? "text-pine-foreground/80" : "text-muted-foreground",
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl",
            featured ? "bg-gold text-gold-foreground" : `${colors.bg} ${colors.ink}`,
          )}
        >
          <Icon className="size-[18px]" />
        </span>
      </div>
      <div
        className={cn(
          "relative mt-4 font-display font-bold leading-none tabular-nums",
          featured ? "text-pine-foreground" : "text-foreground",
          typeof value === "string" && value.length > 9
            ? "text-xl leading-tight"
            : "truncate text-[1.75rem]",
        )}
      >
        {value}
      </div>
      {sub ? (
        <div
          className={cn(
            "relative mt-1.5 truncate text-xs",
            featured ? "text-pine-foreground/75" : "text-muted-foreground",
          )}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
}

export function SectionHeader({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  useTranslationReady();
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div className="min-w-0 flex-1 basis-[140px]">
        <h2 className="font-display text-lg font-bold leading-snug text-foreground">{title}</h2>
        {sub ? <p className="text-xs text-muted-foreground">{sub}</p> : null}
      </div>
      {right ? <div className="shrink-0 text-sm text-muted-foreground">{right}</div> : null}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-3xl border bg-card p-4 shadow-card", className)}>
      {children}
    </section>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed bg-muted/60 p-4 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function PageTitle({ title, sub }: { title: string; sub: string }) {
  useTranslationReady();
  return (
    <div className="mb-4">
      <h1 className="font-display text-2xl font-bold text-primary">{title}</h1>
      <p className="text-sm text-muted-foreground">{sub}</p>
    </div>
  );
}

export function VetDisclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("mt-2.5 text-xs text-muted-foreground", className)}>
      ही माहिती पशुवैद्यकीय सल्ल्याचा पर्याय नाही.
    </p>
  );
}
