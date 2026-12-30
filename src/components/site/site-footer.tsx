import { Link } from "@tanstack/react-router";
import { Globe, LogIn, Mail, MapPin } from "lucide-react";
import { useT } from "@/lib/i18n";
import { SITELINK_NAV } from "@/lib/seo";
import { UserGuide } from "./user-guide";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="mx-auto mt-1 w-full max-w-2xl px-3 pb-20 sm:px-5 md:max-w-5xl md:px-6 md:pb-4 lg:px-8">
      <div className="grid gap-1.5 border-t border-card-line/80 pt-3 text-center text-[11px] leading-snug text-muted-foreground">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="font-brand text-xs font-extrabold">
            <span className="text-primary">GavRan</span> <span className="text-gold-deep">Farm</span>{" "}
            <span className="text-primary">Team</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3 shrink-0" />
            मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा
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
            {SITELINK_NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <UserGuide className="inline-flex items-center gap-1 font-semibold text-primary hover:underline" />
            </li>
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

export function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87"
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp मदत +91 9185266472"
      className="fixed bottom-24 right-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-pine-foreground shadow-float md:bottom-6 md:right-6"
    >
      <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>
    </a>
  );
}
