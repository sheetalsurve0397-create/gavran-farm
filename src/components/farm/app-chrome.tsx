import { Link } from "@tanstack/react-router";
import { BarChart3, Home, Menu, Plus, Wallet } from "lucide-react";
import { LANGS, setLang, useLang, type Lang } from "@/lib/i18n";

function LangPicker() {
  const lang = useLang();
  return (
    <select
      data-no-translate
      aria-label="भाषा / Language"
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
      className="h-8 shrink-0 rounded-full border border-gold/60 bg-pine px-2 text-xs font-semibold text-pine-foreground"
    >
      {LANGS.map((l) => (
        <option key={l.id} value={l.id}>{l.label}</option>
      ))}
    </select>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 bg-pine text-pine-foreground shadow-card">
      <div className="mx-auto grid max-w-md grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-2.5">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="GavRanFarm मुख्य पान">
          <img src="/logo-mark.png" alt="GavRan Farm लोगो" width={40} height={40} className="size-10 shrink-0 rounded-full bg-card" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-brand text-lg font-extrabold">
              <span>GavRan</span> <span className="text-gold">Farm</span>
            </div>
            <div data-no-translate className="truncate text-[11px] text-pine-foreground/75">मातीचा सुगंध, तंत्रज्ञानाची साथ</div>
          </div>
        </Link>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <LangPicker />
          <Link to="/showcase" className="text-[11px] font-semibold text-gold">← मुख्य वेबसाइट</Link>
        </div>
      </div>
    </header>
  );
}

const TABS = [
  { to: "/", label: "मुख्य", icon: Home },
  { to: "/reports", label: "आढावा", icon: BarChart3 },
  { to: "/entry", label: "नोंद भरा", icon: Plus },
  { to: "/accounts", label: "हिशोब", icon: Wallet },
  { to: "/more", label: "अधिक", icon: Menu },
] as const;

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-card shadow-float safe-bottom" aria-label="मुख्य मेनू">
      <ul className="mx-auto grid max-w-md grid-cols-5 gap-1 px-2 py-2">
        {TABS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[12px] font-semibold text-muted-foreground transition-colors data-[status=active]:bg-secondary data-[status=active]:text-primary"
            >
              <Icon className="size-[22px]" strokeWidth={1.8} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
