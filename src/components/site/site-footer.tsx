import { Link } from "@tanstack/react-router";
import { FlaskConical, Images, LogIn, Mail, Phone } from "lucide-react";
import { useFarm } from "@/lib/farm/store";
import { useT } from "@/lib/i18n";

export function SiteFooter() {
  const t = useT();
  const d = useFarm();
  return (
    <footer className="mx-auto mt-2 max-w-md px-4 pb-32">
      <div className="grid gap-3 rounded-3xl border border-gold/40 bg-card p-4 text-center shadow-card">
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
          <Link to="/showcase" className="inline-flex items-center gap-1 font-semibold text-primary">
            <Images className="size-3.5" />
            फार्म झलक व संपर्क
          </Link>
          <a href="mailto:support@gavranfarm.in" className="inline-flex items-center gap-1 font-semibold text-primary">
            <Mail className="size-3.5" />
            support@gavranfarm.in
          </a>
          <Link to="/lab" className="inline-flex items-center gap-1 font-semibold text-primary">
            <FlaskConical className="size-3.5" />
            फार्म लॅब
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
