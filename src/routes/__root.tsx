import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useLayoutEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { setupServiceWorker } from "../lib/pwa";
import { Toaster } from "@/components/ui/sonner";
import { AppHeader, BottomNav, DesktopSidebar } from "@/components/farm/app-chrome";
import { AppLockOverlay } from "@/components/farm/app-lock-overlay";
import { FormsProvider } from "@/components/farm/forms-context";
import { FarmDialogs } from "@/components/farm/forms";
import { MobileCheckoutProvider } from "@/components/farm/mobile-checkout-dialog";
import { ProUnlockManager } from "@/components/farm/pro-unlock-modal";
import { OfflineBanner, PwaInstallBanner, PwaInstallProvider } from "@/components/farm/pwa-install";
import { UpgradePromptProvider } from "@/components/farm/upgrade-prompt";
import { GuideButton, SiteFooter } from "@/components/site/site-footer";
import { supabase } from "@/integrations/supabase/client";
import { startDomTranslation, useLang } from "@/lib/i18n";
import { applyTheme, THEME_INIT_SCRIPT, useTheme } from "@/lib/theme";
import { startCloudSync } from "@/lib/farm/cloud-sync";
import { ROOT_JSON_LD, SITE_NAME, SITE_URL } from "@/lib/seo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">पान सापडले नाही</h2>
        <p className="mt-2 text-sm text-muted-foreground">तुम्ही शोधत असलेले पान उपलब्ध नाही.</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            मुख्य पानावर जा
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">हे पान लोड झाले नाही</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          थोडी तांत्रिक अडचण आली आहे. पुन्हा प्रयत्न करा किंवा मुख्य पानावर जा.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            पुन्हा प्रयत्न करा
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            मुख्य पानावर जा
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, sets its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "GavRan Farm · गावरान फार्म | Smart Tracker, पिल्ली, ई-बुक व PRO प्लॅन्स" },
      {
        name: "description",
        content:
          "मातीचा सुगंध, तंत्रज्ञानाची साथ · गावरान पिल्ली व उत्पादने, मराठी कुक्कुटपालन ई-बुक (₹99) आणि स्मार्ट पोल्ट्री फार्म ट्रॅकर ॲप (मोफत बेसिक ₹0 व PRO प्लॅन्स). GavRan Farm Smart Tracker for poultry farmers.",
      },
      { name: "author", content: SITE_NAME },
      { name: "theme-color", content: "#0A2F2B" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: SITE_NAME },
      {
        property: "og:title",
        content: "GavRan Farm · गावरान फार्म | Smart Tracker, पिल्ली, ई-बुक व PRO प्लॅन्स",
      },
      {
        property: "og:description",
        content:
          "मातीचा सुगंध, तंत्रज्ञानाची साथ · गावरान पिल्ली व उत्पादने, मराठी कुक्कुटपालन ई-बुक (₹99) आणि स्मार्ट पोल्ट्री फार्म ट्रॅकर ॲप. GavRan Farm Smart Tracker for poultry farmers.",
      },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "mr_IN" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "GavRan Farm · गावरान फार्म | Smart Tracker, पिल्ली, ई-बुक व PRO प्लॅन्स",
      },
      {
        name: "twitter:description",
        content:
          "मातीचा सुगंध, तंत्रज्ञानाची साथ · गावरान पिल्ली व उत्पादने, मराठी कुक्कुटपालन ई-बुक (₹99) आणि स्मार्ट पोल्ट्री फार्म ट्रॅकर ॲप.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Mukta:wght@400;500;600;700;800&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="mr" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ROOT_JSON_LD) }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const lang = useLang();
  const theme = useTheme();
  useEffect(() => {
    setupServiceWorker();
  }, []);
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
  useLayoutEffect(() => {
    let stopTranslation: (() => void) | undefined;
    const onReady = () => {
      if (!stopTranslation) stopTranslation = startDomTranslation();
    };
    document.addEventListener("gavranfarm:translation-ready", onReady);
    return () => {
      document.removeEventListener("gavranfarm:translation-ready", onReady);
      stopTranslation?.();
    };
  }, []);
  useEffect(() => startCloudSync(), []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <PwaInstallProvider>
        <MobileCheckoutProvider>
          <UpgradePromptProvider>
            <FormsProvider>
              <div className="min-h-dvh bg-background">
                <AppHeader />
                <div className="mx-auto flex max-w-7xl">
                  <DesktopSidebar />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <main className="mx-auto w-full max-w-2xl flex-1 px-3 pb-6 pt-4 sm:px-5 md:max-w-5xl md:px-6 md:py-6 lg:px-8">
                      <OfflineBanner />
                      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
                      <Outlet />
                    </main>
                    <SiteFooter />
                  </div>
                </div>
                <PwaInstallBanner />
                <GuideButton />
                <BottomNav />
              </div>
              <FarmDialogs />
              <ProUnlockManager />
              <AppLockOverlay />
              <Toaster position="top-center" richColors />
            </FormsProvider>
          </UpgradePromptProvider>
        </MobileCheckoutProvider>
      </PwaInstallProvider>
    </QueryClientProvider>
  );
}
