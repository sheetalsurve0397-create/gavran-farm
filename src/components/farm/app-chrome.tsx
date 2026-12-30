import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  CalendarClock,
  Check,
  ClipboardList,
  Clock,
  Crown,
  Feather,
  FileSpreadsheet,
  HandCoins,
  Home,
  Info,
  Layers,
  Lock,
  Menu,
  MessageCircle,
  PackageCheck,
  Plus,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Wallet,
  Wheat,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { feedStock, pendingTasks } from "@/lib/farm/calc";
import { addDays, formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { LANGS, setLang, useLang } from "@/lib/i18n";
import { FREE_PLAN, PURCHASES, type ProFeatureKey } from "@/lib/plans";
import { isAnnualProActive, isProActive, useProStatus } from "@/lib/pro";
import { cn } from "@/lib/utils";

function LangPicker() {
  const lang = useLang();
  return (
    <div
      data-no-translate
      role="group"
      aria-label="भाषा / Language"
      className="inline-flex shrink-0 items-center rounded-lg border border-gold/45 bg-primary-deep p-0.5"
    >
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          aria-pressed={lang === l.id}
          onClick={() => setLang(l.id)}
          className={cn(
            "min-h-[26px] whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-bold transition-colors sm:min-h-[28px] sm:px-2.5 sm:py-1 sm:text-xs",
            lang === l.id
              ? "bg-gold text-gold-foreground"
              : "text-pine-foreground/85 hover:text-pine-foreground",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

type NavEntry = {
  to: string;
  hash?: string;
  label: string;
  icon: typeof Home;
  exact?: boolean;
  proFeature?: ProFeatureKey;
};

type NavGroup = {
  title: string;
  pro?: boolean;
  items: NavEntry[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    title: "मुख्य",
    items: [
      { to: "/", label: "मुख्य", icon: Home, exact: true },
      { to: "/reports", label: "आढावा", icon: BarChart3 },
      { to: "/entry", label: "नोंद भरा", icon: Plus, exact: true },
      { to: "/tasks", label: "आठवणी", icon: Bell },
    ],
  },
  {
    title: "फार्म",
    items: [
      { to: "/batches", label: "बॅचेस", icon: Layers, exact: true, proFeature: "batches" },
      { to: "/feed-health", label: "खाद्य व आरोग्य", icon: Wheat, exact: true, proFeature: "feedHealth" },
      { to: "/demo", label: "सराव डेमो", icon: Sparkles, exact: true },
    ],
  },
  {
    title: "पैसे",
    items: [
      { to: "/accounts", label: "हिशोब", icon: Wallet },
      { to: "/credits", label: "ग्राहक / उधारी", icon: HandCoins, proFeature: "credits" },
      { to: "/suppliers", label: "पुरवठादार / देणी", icon: Receipt, exact: true, proFeature: "suppliers" },
      { to: "/monthly", label: "मासिक अहवाल", icon: FileSpreadsheet, proFeature: "monthlyReport" },
    ],
  },
  {
    title: "सेटअप",
    items: [
      { to: "/more", label: "फार्म सेटिंग्ज", icon: Settings },
      { to: "/plans", label: "खाते व प्लॅन", icon: Crown },
    ],
  },
  {
    title: "GavRan Farm",
    items: [
      { to: "/products", label: "पिल्ली व उत्पादने", icon: Feather, exact: true },
      { to: "/app", label: "स्मार्ट ट्रॅकर ॲप", icon: Smartphone, exact: true },
      { to: "/plans", label: "PRO प्लॅन्स", icon: Crown, exact: true },
      { to: "/ebook", label: "ई-बुक (₹99)", icon: BookOpen, exact: true },
      { to: "/about", label: "आमच्याबद्दल", icon: Info, exact: true },
    ],
  },
];

const SEARCH_PAGES: { to: string; label: string; proFeature?: ProFeatureKey }[] = [
  { to: "/", label: "मुख्य" },
  { to: "/products", label: "पिल्ली व उत्पादने" },
  { to: "/app", label: "स्मार्ट ट्रॅकर ॲप" },
  { to: "/plans", label: "PRO प्लॅन्स" },
  { to: "/ebook", label: "ई-बुक (₹99)" },
  { to: "/about", label: "आमच्याबद्दल" },
  { to: "/reports", label: "आढावा" },
  { to: "/entry", label: "नोंद भरा" },
  { to: "/tasks", label: "आठवणी" },
  { to: "/batches", label: "बॅचेस", proFeature: "batches" },
  { to: "/feed-health", label: "खाद्य व आरोग्य", proFeature: "feedHealth" },
  { to: "/accounts", label: "हिशोब" },
  { to: "/credits", label: "ग्राहक / उधारी", proFeature: "credits" },
  { to: "/suppliers", label: "पुरवठादार / देणी", proFeature: "suppliers" },
  { to: "/monthly", label: "मासिक अहवाल", proFeature: "monthlyReport" },
  { to: "/more", label: "फार्म सेटिंग्ज" },
  { to: "/demo", label: "मोफत सराव डेमो" },
];

const WHATSAPP_HELP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%AE%E0%A4%A7%E0%A5%8D%E0%A4%AF%E0%A5%87%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87";

function SidebarNavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pro = useProStatus();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const proActive = isProActive(pro);
  return (
    <div className="flex flex-col gap-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="grid gap-1">
          <div className="flex items-center justify-between px-3 pb-1 text-[11px] font-bold text-pine-foreground/65">
            <span>{group.title}</span>
            {group.pro ? (
              <span
                data-no-translate
                className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-gold-foreground"
              >
                PRO
              </span>
            ) : null}
          </div>
          <ul className="grid gap-1">
            {group.items.map(({ to, hash, label, icon: Icon, exact, proFeature }) => {
              const isLockedItem = !unlocked && Boolean(proFeature);
              if (isLockedItem && proFeature) {
                return (
                  <li key={`${to}-${hash ?? ""}-${label}`}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate?.();
                        openUpgradePrompt(proFeature);
                      }}
                      className="flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-semibold text-pine-foreground/75 transition-colors hover:bg-primary-deep hover:text-pine-foreground"
                    >
                      <Icon className="size-[17px] shrink-0 opacity-80" strokeWidth={2} />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                      <Lock className="size-3.5 shrink-0 text-gold" aria-label="PRO सुविधा" />
                    </button>
                  </li>
                );
              }
              return (
                <li key={`${to}-${hash ?? ""}-${label}`}>
                  <Link
                    to={to}
                    {...(hash ? { hash } : {})}
                    activeOptions={{ exact: !!exact || !!hash, includeHash: true }}
                    onClick={onNavigate}
                    className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-pine-foreground data-[status=active]:bg-gold data-[status=active]:font-extrabold data-[status=active]:text-gold-foreground"
                  >
                    <Icon className="size-[17px] shrink-0" strokeWidth={2} />
                    <span className="truncate">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="grid gap-1 border-t border-white/10 pt-2">
        <a
          href={WHATSAPP_HELP_URL}
          target="_blank"
          rel="noreferrer"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-pine-foreground/90 transition-colors hover:bg-primary-deep"
        >
          <span className="flex items-center gap-3">
            <MessageCircle className="size-[17px] shrink-0 text-gold" />
            <span>मदत</span>
          </span>
          <span data-no-translate className="text-[11px] text-pine-foreground/70">
            +91 9185266472
          </span>
        </a>

        <div className="mx-1 mt-1 rounded-2xl border border-gold/30 bg-primary-deep p-3 text-xs">
          <div className="font-bold text-gold">
            {proActive
              ? isAnnualProActive(pro)
                ? "वार्षिक PRO सक्रिय"
                : "मासिक PRO सक्रिय"
              : pro.isExpired
                ? "PRO प्लॅन संपला"
                : `${FREE_PLAN.name} (₹${FREE_PLAN.price})`}
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-pine-foreground/85">
            {proActive
              ? pro.daysRemaining != null
                ? `${pro.daysRemaining} दिवस बाकी`
                : "सर्व PRO सुविधा सुरू आहेत"
              : pro.isExpired
                ? "पुन्हा सुरू करा — सध्या बेसिक मोफत सुरू आहे"
                : "PRO: ₹99/महिना · ₹799/वर्ष + मोफत ई-बुक"}
          </div>
          {!proActive ? (
            <button
              type="button"
              onClick={() => {
                onNavigate?.();
                openUpgradePrompt();
              }}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold px-2.5 py-1.5 text-[11px] font-extrabold text-gold-foreground transition-transform active:scale-95"
            >
              <Crown className="size-3.5" />
              <span>PRO मध्ये अपग्रेड करा</span>
            </button>
          ) : null}
          <a
            href={
              isAnnualProActive(pro)
                ? PURCHASES.yearly.freeEbookUrl
                : PURCHASES.ebook.previewUrl
            }
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 font-bold text-gold hover:underline"
          >
            <BookOpen className="size-3.5" />
            <span>
              {isAnnualProActive(pro) ? "मोफत ई-बुक मिळवा" : "ebook.gavranfarm.in"}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function AppHeader() {
  const d = useFarm();
  const pro = useProStatus();
  const lang = useLang();
  const today = useToday();
  const navigate = useNavigate();
  const { open, openAllEntries } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const proActive = isProActive(pro);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [bellOpen, setBellOpen] = useState(false);

  const tasks = useMemo(() => (today ? pendingTasks(d, today, 7) : []), [d, today]);
  const feed = feedStock(d);
  const lowFeed = d.feedPurchases.length > 0 && feed < 50;
  const alertCount = tasks.length + (lowFeed ? 1 : 0);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = SEARCH_PAGES.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || p.to.toLowerCase().includes(q),
    ).map((p) => ({
      kind: "पान" as const,
      id: p.to,
      title: p.label,
      sub: p.to,
      to: p.to,
      proFeature: p.proFeature,
    }));

    if (!q) return pages.slice(0, 6);

    const batches = d.batches
      .filter((b) => b.name.toLowerCase().includes(q) || b.breed.toLowerCase().includes(q))
      .map((b) => ({
        kind: "बॅच" as const,
        id: b.id,
        title: b.name,
        sub: `${b.breed} · ${fmtNum(b.birdCount)} पक्षी`,
        to: "/batches" as const,
        proFeature: "batches" as ProFeatureKey,
      }));

    const customers = d.customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.village.toLowerCase().includes(q) ||
          c.phone.includes(q),
      )
      .map((c) => ({
        kind: "ग्राहक" as const,
        id: c.id,
        title: c.name,
        sub: [c.village, c.phone].filter(Boolean).join(" · ") || "ग्राहक उधारी",
        to: "/credits" as const,
        proFeature: "credits" as ProFeatureKey,
      }));

    const matchingTasks = tasks
      .filter((t) => t.title.toLowerCase().includes(q))
      .map((t) => ({
        kind: "काम" as const,
        id: t.id,
        title: t.title,
        sub: formatDate(t.dueDate),
        to: "/tasks" as const,
        proFeature: undefined as ProFeatureKey | undefined,
      }));

    return [...pages, ...batches, ...customers, ...matchingTasks].slice(0, 10);
  }, [query, d.batches, d.customers, tasks]);

  return (
    <header className="sticky top-0 z-30 border-b border-primary-deep bg-pine text-pine-foreground shadow-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="मेनू उघडा"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-gold"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-r border-primary-deep bg-pine p-0 text-pine-foreground"
            >
              <SheetHeader className="border-b border-white/10 px-4 py-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 font-brand text-lg font-extrabold text-pine-foreground">
                  <img
                    src="/logo-mark.png"
                    alt="GavRan Farm"
                    className="size-9 rounded-full bg-card"
                  />
                  <span>
                    GavRan <span className="text-gold">Farm</span>
                  </span>
                </SheetTitle>
                <SheetDescription className="text-xs text-pine-foreground/75">
                  मातीचा सुगंध, तंत्रज्ञानाची साथ
                </SheetDescription>
              </SheetHeader>
              <nav className="max-h-[calc(100dvh-96px)] overflow-y-auto p-3">
                <SidebarNavContent onNavigate={() => setMenuOpen(false)} />
              </nav>
            </SheetContent>
          </Sheet>

          <Link
            to="/"
            className="flex min-w-0 items-center gap-2"
            aria-label="GavRan Farm · Smart Tracker मुख्य पान"
          >
            <img
              src="/logo-mark.png"
              alt="GavRan Farm लोगो"
              width={36}
              height={36}
              className="size-8 shrink-0 rounded-full bg-card sm:size-9"
            />
            <div className="min-w-0 leading-tight">
              <div
                data-no-translate
                className="truncate font-brand text-sm font-extrabold sm:text-base md:text-lg"
              >
                <span>GavRan</span> <span className="text-gold">Farm</span>
                <span className="hidden font-semibold text-pine-foreground/90 lg:inline">
                  {" "}
                  · Smart Tracker
                </span>
              </div>
              <div
                data-no-translate
                className="hidden truncate text-[11px] text-pine-foreground/80 md:block"
              >
                मातीचा सुगंध, तंत्रज्ञानाची साथ
              </div>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            to="/plans"
            className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-gold px-2 text-[11px] font-extrabold text-gold-foreground shadow-sm transition-transform active:scale-95 sm:h-8 sm:px-2.5 sm:text-xs"
          >
            <Crown className="hidden size-3.5 sm:block" />
            <span>
              {proActive ? "PRO सक्रिय" : pro.isExpired ? "रिन्यू करा" : "मोफत · अपग्रेड"}
            </span>
          </Link>

          <button
            type="button"
            aria-label="शोधा"
            onClick={() => {
              setQuery("");
              setSearchOpen(true);
            }}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-gold sm:size-9"
          >
            <Search className="size-[18px]" />
          </button>

          <LangPicker />

          <button
            type="button"
            aria-label="सूचना आणि आठवणी"
            onClick={() => setBellOpen(true)}
            className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-gold sm:size-9"
          >
            <Bell className="size-[18px]" />
            {alertCount > 0 ? (
              <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-extrabold text-gold-foreground">
                {alertCount > 9 ? "9+" : alertCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            aria-label="सर्व नोंदी"
            onClick={openAllEntries}
            className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-gold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-95 md:inline-flex"
          >
            <Plus className="size-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>फार्ममध्ये शोधा</DialogTitle>
            <DialogDescription>बॅच, ग्राहक, कामे किंवा विभाग पटकन शोधा.</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
            <input
              className="field pl-9"
              placeholder="नाव, बॅच किंवा विभाग लिहा..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <ul className="grid max-h-64 gap-1.5 overflow-y-auto">
            {searchResults.length === 0 ? (
              <li className="py-4 text-center text-sm text-muted-foreground">काहीही सापडले नाही.</li>
            ) : (
              searchResults.map((item) => {
                const lockedItem = !unlocked && Boolean(item.proFeature);
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        if (lockedItem && item.proFeature) {
                          openUpgradePrompt(item.proFeature);
                          return;
                        }
                        navigate({ to: item.to });
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2 text-left transition-colors hover:bg-muted"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {item.title}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{item.sub}</div>
                      </div>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold",
                          lockedItem
                            ? "bg-tint-amber text-tint-amber-ink"
                            : "bg-tint-green text-tint-green-ink",
                        )}
                      >
                        {lockedItem ? <Lock className="size-3" /> : null}
                        {lockedItem ? "PRO" : item.kind}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </DialogContent>
      </Dialog>

      {/* Notifications / Reminders Dialog */}
      <Dialog open={bellOpen} onOpenChange={setBellOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>सूचना व आठवणी</DialogTitle>
            <DialogDescription>आजची कामे, लसीकरण आणि खाद्य साठा स्थिती.</DialogDescription>
          </DialogHeader>
          <div className="grid max-h-80 gap-2.5 overflow-y-auto">
            {lowFeed ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-tint-rose p-3 text-sm text-tint-rose-ink">
                <span className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="size-4 shrink-0" />
                  खाद्य फक्त {fmtKg(feed, lang)} शिल्लक आहे
                </span>
                <Button
                  size="sm"
                  onClick={() => {
                    setBellOpen(false);
                    open("feed");
                  }}
                >
                  भरा
                </Button>
              </div>
            ) : null}
            {tasks.length === 0 ? (
              <p className="rounded-2xl border border-dashed p-4 text-center text-sm text-muted-foreground">
                सध्या कोणतीही तातडीची सूचना नाही.
              </p>
            ) : (
              tasks.map((item) => {
                const nextDate = addDays(
                  item.dueDate < (today || item.dueDate) ? today || item.dueDate : item.dueDate,
                  1,
                );
                return (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-background p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {item.title}
                        </span>
                        {item.kind === "hatch" ? (
                          <span className="rounded-md bg-tint-sky px-1.5 py-0.5 text-[10px] font-bold text-tint-sky-ink">
                            हॅचरी
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarClock className="size-3.5" />
                        <span>{formatDate(item.dueDate)}</span>
                      </div>
                    </div>
                    {item.kind === "hatch" ? (
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          setBellOpen(false);
                          navigate({ to: "/lab" });
                        }}
                      >
                        नोंद पहा
                      </Button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          onClick={() => {
                            const done = today || item.dueDate;
                            if (item.kind === "vaccine") farm.setVaccineDone(item.id, done);
                            else farm.setTaskDone(item.id, done);
                            toast.success("काम पूर्ण झाले");
                          }}
                        >
                          <Check />
                          पूर्ण
                        </Button>
                        <Button
                          size="sm"
                          variant="soft"
                          onClick={() => {
                            if (item.kind === "vaccine") farm.postponeVaccine(item.id, nextDate);
                            else farm.postponeTask(item.id, nextDate);
                            toast.success("काम पुढे ढकलले");
                          }}
                        >
                          <Clock />
                          पुढे ढकला
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setBellOpen(false);
                navigate({ to: "/tasks" });
              }}
            >
              सर्व आठवणी पहा
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function DesktopSidebar() {
  return (
    <aside
      aria-label="फार्म नेव्हिगेशन"
      className="hidden w-56 shrink-0 border-r border-primary-deep bg-pine text-pine-foreground md:flex md:flex-col lg:w-64"
    >
      <div className="sticky top-[53px] flex max-h-[calc(100dvh-53px)] flex-col overflow-y-auto p-3">
        <Link
          to="/"
          className="mb-3 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-primary-deep px-3 py-2.5"
        >
          <img
            src="/logo-mark.png"
            alt="GavRan Farm लोगो"
            className="size-8 shrink-0 rounded-full bg-card"
          />
          <div data-no-translate className="min-w-0 leading-tight">
            <div className="truncate font-brand text-sm font-extrabold text-pine-foreground">
              GavRan <span className="text-gold">Farm</span>
            </div>
            <div className="truncate text-[10px] text-pine-foreground/75">
              मातीचा सुगंध, तंत्रज्ञानाची साथ
            </div>
          </div>
        </Link>
        <nav aria-label="डावा मेनू">
          <SidebarNavContent />
        </nav>
      </div>
    </aside>
  );
}

export function BottomNav() {
  const { openAllEntries } = useForms();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-pine text-pine-foreground shadow-float safe-bottom md:hidden"
      aria-label="मुख्य मेनू"
    >
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        <li>
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/75 transition-colors data-[status=active]:text-gold"
          >
            <Home className="size-5" strokeWidth={2} />
            <span>मुख्य</span>
          </Link>
        </li>
        <li>
          <Link
            to="/reports"
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/75 transition-colors data-[status=active]:text-gold"
          >
            <BarChart3 className="size-5" strokeWidth={2} />
            <span>आढावा</span>
          </Link>
        </li>
        <li className="flex justify-center">
          <button
            type="button"
            onClick={openAllEntries}
            aria-label="सर्व नोंदी"
            className="relative -top-3.5 flex size-14 items-center justify-center rounded-full border-4 border-background bg-gold text-gold-foreground shadow-lg transition-transform active:scale-95"
          >
            <Plus className="size-7 stroke-[2.6]" />
          </button>
        </li>
        <li>
          <Link
            to="/accounts"
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/75 transition-colors data-[status=active]:text-gold"
          >
            <Wallet className="size-5" strokeWidth={2} />
            <span>हिशोब</span>
          </Link>
        </li>
        <li>
          <Link
            to="/more"
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/75 transition-colors data-[status=active]:text-gold"
          >
            <PackageCheck className="size-5" strokeWidth={2} />
            <span>अधिक</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
