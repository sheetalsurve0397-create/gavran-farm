import { Link } from "@tanstack/react-router";
import { BarChart3, Home, Menu, Plus, UserRound, Wallet } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 bg-primary-deep text-primary-foreground">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img src="/logo-mark.png" alt="" width={40} height={40} className="size-10 shrink-0 rounded-xl ring-1 ring-gold/40" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-brand text-xl font-bold tracking-wide">GavRanFarm</div>
            <div className="truncate text-xs font-medium text-primary-foreground/75">
              पोल्ट्री फार्म व्यवस्थापन
            </div>
          </div>
        </Link>
        <Link
          to="/more"
          aria-label="प्रोफाइल आणि सेटिंग्ज"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
        >
          <UserRound className="size-5" />
        </Link>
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
