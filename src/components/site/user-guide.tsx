import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { GUIDE_QUICK_STEPS } from "@/lib/guide-content";
import { useLang, type Lang } from "@/lib/i18n";

function translateGuideLabel(label: string | undefined, lang: Lang): string {
  if (label && label !== "वापरकर्ता मार्गदर्शिका") {
    return label;
  }
  return lang === "en"
    ? "User Guide"
    : lang === "hi"
      ? "उपयोगकर्ता गाइड"
      : "वापरकर्ता मार्गदर्शिका";
}

export function UserGuide({
  className,
  label,
  ariaLabel,
  title: triggerTitle,
  children,
}: {
  className?: string;
  label?: string;
  ariaLabel?: string;
  title?: string;
  children?: ReactNode;
}) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const dialogTitle = translateGuideLabel(undefined, lang);
  const triggerText = translateGuideLabel(label, lang);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        data-no-translate
        aria-label={ariaLabel ?? (children ? dialogTitle : undefined)}
        title={triggerTitle ?? (children ? dialogTitle : undefined)}
        className={className ?? "inline-flex items-center gap-1 font-semibold text-primary"}
      >
        {children ?? (
          <>
            <BookOpen className="size-4" />
            {triggerText}
          </>
        )}
      </DialogTrigger>
      <DialogContent
        data-no-translate
        className="max-h-[88dvh] max-w-md overflow-y-auto rounded-3xl border-[#E7DFCE] bg-[#FDFBF7] p-5 text-[#14231F] sm:p-6"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-xl font-extrabold text-[#1B4332]">
            GavRan Farm वापरण्याची सोपी पद्धत
          </DialogTitle>
          <DialogDescription className="text-sm text-[#4B5B53]">
            पहिल्या दिवशी या 5 सोप्या पायऱ्या करा.
          </DialogDescription>
        </DialogHeader>

        <ol className="grid gap-2.5 pt-1">
          {GUIDE_QUICK_STEPS.map((step, idx) => (
            <li
              key={step}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-[#22342C]"
            >
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#EEF4F0] text-xs font-bold text-[#1B4332] tabular-nums">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center gap-2.5 pt-3">
          <Link
            to="/guide"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1B4332] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#235641]"
          >
            <BookOpen className="size-4 shrink-0 text-[#F6C76A]" />
            <span>पूर्ण मार्गदर्शिका</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-[#D7CEBA] bg-white px-4 py-2.5 text-sm font-bold text-[#1B4332] transition-colors hover:bg-[#F3EDE0]"
          >
            बंद करा
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
