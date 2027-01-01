import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Globe, LogIn, Mail } from "lucide-react";
import { useLang, useT } from "@/lib/i18n";
import { SITELINK_NAV } from "@/lib/seo";
import { UserGuide } from "./user-guide";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="mx-auto mt-1 w-full max-w-2xl px-3 pb-24 sm:px-5 md:max-w-5xl md:px-6 lg:px-8 lg:pb-20">
      <div className="grid gap-1.5 border-t border-card-line/80 pt-3 text-center text-[11px] leading-snug text-muted-foreground">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="font-brand text-xs font-extrabold">
            <span className="text-primary">GavRan</span> <span className="text-gold-deep">Farm</span>{" "}
            <span className="text-primary">Team</span>
          </span>
          <a
            href="mailto:support@gavranfarm.in"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <Mail className="size-3 shrink-0" />
            support@gavranfarm.in
          </a>
          <a
            href="https://gavranfarm.in"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <Globe className="size-3 shrink-0" />
            gavranfarm.in
          </a>
        </div>
        <nav aria-label="मुख्य विभाग">
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-semibold text-primary">
            {SITELINK_NAV.filter((item) => item.to === "/about").map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="धोरणे">
          <ul className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-muted-foreground">
            <li>
              <Link to="/privacy" className="hover:text-primary hover:underline">
                गोपनीयता धोरण
              </Link>
            </li>
            <li aria-hidden="true">·</li>
            <li>
              <Link to="/terms" className="hover:text-primary hover:underline">
                अटी व शर्ती
              </Link>
            </li>
            <li aria-hidden="true">·</li>
            <li>
              <Link to="/refund" className="hover:text-primary hover:underline">
                परतावा धोरण
              </Link>
            </li>
            <li aria-hidden="true">·</li>
            <li>
              <Link
                to="/auth"
                onClick={() => sessionStorage.setItem("gavranfarm:after-login", "/owner")}
                className="inline-flex items-center gap-1 opacity-70 hover:text-primary hover:opacity-100"
              >
                <LogIn className="size-2.5" />
                {t("Admin", "Admin")}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export function GuideButton() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const lang = useLang();
  if (pathname === "/guide") return null;
  const shortLabel = lang === "en" ? "Guide" : lang === "hi" ? "गाइड" : "गाईड";
  return (
    <UserGuide className="fixed bottom-24 right-4 z-30 flex size-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border border-gold/45 bg-pine text-gold shadow-float transition-transform hover:scale-105 active:scale-95 lg:bottom-6 lg:right-6">
      <BookOpen className="size-5 shrink-0" aria-hidden="true" />
      <span className="text-[10px] font-semibold leading-none">{shortLabel}</span>
    </UserGuide>
  );
}
