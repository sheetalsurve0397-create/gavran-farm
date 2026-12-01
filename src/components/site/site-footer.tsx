import { Link } from "@tanstack/react-router";
import { Images, LogIn, Phone, Users } from "lucide-react";
import { fmtNum } from "@/lib/farm/format";
import { useFarm } from "@/lib/farm/store";
import { useT } from "@/lib/i18n";
import { useVisitorCount } from "@/lib/site/visitors";

export function SiteFooter() {
  const t = useT();
  const d = useFarm();
  const visitors = useVisitorCount();
  return (
    <footer className="mx-auto mt-2 max-w-md px-4 pb-32">
      <div className="grid gap-3 rounded-3xl border border-gold/40 bg-card p-4 text-center shadow-card">
        <div className="mx-auto flex items-center gap-2 rounded-2xl bg-secondary px-4 py-2 text-primary">
          <Users className="size-5" />
          <span className="text-sm font-semibold">{t("एकूण भेटी", "Total Visitors")}</span>
          <span className="font-display text-xl font-bold" aria-live="polite">
            {visitors.data != null ? fmtNum(visitors.data) : "—"}
          </span>
        </div>
        <div className="font-brand text-lg font-extrabold">
          <span className="text-primary">GavRan</span>
          <span className="text-gold-deep">Farm</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{d.settings.village}</span>
          {d.settings.phone ? (
            <a href={`tel:${d.settings.phone}`} className="inline-flex items-center gap-1 font-semibold text-primary">
              <Phone className="size-3.5" />
              {d.settings.phone}
            </a>
          ) : null}
          {d.settings.upiId ? <span data-no-translate className="font-semibold text-primary">UPI: {d.settings.upiId}</span> : null}
          <Link to="/showcase" className="inline-flex items-center gap-1 font-semibold text-primary">
            <Images className="size-3.5" />
            फार्म झलक व संपर्क
          </Link>
          <Link to="/owner" className="inline-flex items-center gap-1 font-semibold text-primary">
            <LogIn className="size-3.5" />
            {t("फार्म लॉगिन", "Farm Login")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
