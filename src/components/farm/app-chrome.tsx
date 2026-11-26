import { Link } from "@tanstack/react-router";
import { BarChart3, Home, Menu, Plus, UserRound, Wallet } from "lucide-react";
import { LANGS, setLang, useLang, type Lang } from "@/lib/i18n";

function LangPicker() {
  const lang = useLang();
  return (
    <select
      data-no-translate
      aria-label="भाषा / Language"
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
      className="h-9 shrink-0 rounded-full border border-gold/50 bg-secondary px-3 text-sm font-semibold text-primary"
    >
      {LANGS.map((l) => (
        <option key={l.id} value={l.id}>{l.label}</option>
      ))}
    </select>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/40 bg-card">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-2.5">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="GavRanFarm मुख्य पान">
          <img src="/logo-mark.png" alt="GavRan Farm लोगो" width={48} height={48} className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-brand text-[1.25rem] font-extrabold">
              <span className="text-primary">GavRan</span>
              <span className="text-gold-deep">Farm</span>
            </div>
            <div className="truncate text-xs font-medium text-muted-foreground">पोल्ट्री फार्म व्यवस्थापन</div>
          </div>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
        <LangPicker />
        <Link
          to="/more"
          aria-label="प्रोफाइल आणि सेटिंग्ज"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary transition-colors hover:bg-accent"
        >
          <UserRound className="size-5" />
        </Link>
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
