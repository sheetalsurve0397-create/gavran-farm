import { CheckCircle2, Download, Share2, Smartphone, WifiOff, X } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Panel } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useOnlineStatus, usePwaInstall } from "@/lib/use-pwa-install";

type PwaInstallContextValue = ReturnType<typeof usePwaInstall> & {
  promptInstall: () => Promise<void>;
  openGuide: () => void;
};

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const pwa = usePwaInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  const promptInstall = async () => {
    const result = await pwa.triggerInstall();
    if (result === "accepted") {
      toast.success("GavRan Farm ॲप तुमच्या मोबाईलवर इन्स्टॉल झाले!");
    } else if (result === "guide") {
      setGuideOpen(true);
    }
  };

  return (
    <PwaInstallContext.Provider
      value={{
        ...pwa,
        promptInstall,
        openGuide: () => setGuideOpen(true),
      }}
    >
      {children}

      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <Smartphone className="size-5 shrink-0 text-gold-deep" />
              GavRan Farm ॲप कसे इन्स्टॉल करावे?
            </DialogTitle>
            <DialogDescription>
              मोबाईलच्या होम स्क्रीनवरून एका क्लिकमध्ये ॲप उघडा. इंटरनेट नसतानाही ऑफलाईन चालते.
            </DialogDescription>
          </DialogHeader>

          {pwa.isIOS ? (
            <ol className="grid gap-2.5 text-sm text-foreground">
              <li className="flex items-start gap-2.5 rounded-2xl border bg-secondary/50 p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
                  1
                </span>
                <span>
                  Safari ब्राउझरमध्ये खालील <strong className="inline-flex items-center gap-1"><Share2 className="size-3.5" /> Share</strong> बटणावर दाबा.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-2xl border bg-secondary/50 p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
                  2
                </span>
                <span>
                  खाली स्क्रोल करून <strong>&ldquo;Add to Home Screen&rdquo;</strong> निवडा आणि वरती <strong>Add</strong> दाबा.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="grid gap-2.5 text-sm text-foreground">
              <li className="flex items-start gap-2.5 rounded-2xl border bg-secondary/50 p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
                  1
                </span>
                <span>
                  Chrome ब्राउझरच्या उजव्या कोपऱ्यातील <strong>3 ठिपके (⋮)</strong> मेन्यूवर दाबा.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-2xl border bg-secondary/50 p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
                  2
                </span>
                <span>
                  <strong>&ldquo;Install app&rdquo;</strong> किंवा <strong>&ldquo;Add to Home screen&rdquo;</strong> निवडा आणि <strong>Install</strong> दाबा.
                </span>
              </li>
            </ol>
          )}

          {pwa.inIframe ? (
            <p className="rounded-xl bg-tint-amber px-3 py-2 text-xs font-semibold text-tint-amber-ink">
              नोंद: सध्या हे ॲप preview विंडोमध्ये उघडलेले आहे, त्यामुळे ब्राउझर थेट इन्स्टॉल करू देत नाही. थेट इन्स्टॉलसाठी तुमची live वेबसाइट थेट Chrome किंवा Safari मध्ये उघडा.
            </p>
          ) : (
            <p className="rounded-xl bg-tint-amber px-3 py-2 text-xs font-semibold text-tint-amber-ink">
              टीप: तुम्ही WhatsApp मध्ये लिंक उघडली असल्यास, वरच्या मेन्यूमधून &ldquo;Open in Chrome&rdquo; निवडा.
            </p>
          )}

          <Button type="button" onClick={() => setGuideOpen(false)} className="w-full">
            समजले
          </Button>
        </DialogContent>
      </Dialog>
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstallContext(): PwaInstallContextValue {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error("usePwaInstallContext must be used inside PwaInstallProvider");
  }
  return ctx;
}

/**
 * Floating popup banner prompting mobile/desktop users to install the PWA.
 * Positioned above the bottom nav and clear of the floating WhatsApp button.
 */
export function PwaInstallBanner() {
  const { ready, isInstalled, bannerDismissed, dismissBanner, promptInstall } =
    usePwaInstallContext();

  if (!ready || isInstalled || bannerDismissed) return null;

  return (
    <div
      role="region"
      aria-label="ॲप इन्स्टॉल करा"
      className="fixed bottom-[10rem] inset-x-3 z-40 mx-auto max-w-md animate-rise lg:bottom-6 lg:left-6 lg:right-auto lg:mx-0 lg:w-[340px]"
    >
      <div className="flex items-center gap-3 rounded-2xl border-2 border-gold bg-pine p-3 text-pine-foreground shadow-float">
        <img
          src="/logo-mark.png"
          alt="GavRan Farm"
          className="size-11 shrink-0 rounded-xl bg-white object-cover p-0.5 shadow-xs"
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-extrabold leading-tight text-gold">
            GavRan Farm ॲप इन्स्टॉल करा
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-pine-foreground/85">
            होम स्क्रीनवरून एका क्लिकमध्ये उघडा (ऑफलाईनही चालते)
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          variant="gold"
          onClick={() => void promptInstall()}
          className="shrink-0 px-3 font-extrabold"
        >
          <Download className="size-3.5" />
          इन्स्टॉल
        </Button>
        <button
          type="button"
          aria-label="बंद करा"
          onClick={dismissBanner}
          className="-mr-1 grid size-7 shrink-0 place-items-center rounded-full text-pine-foreground/75 transition-colors hover:bg-white/10 hover:text-pine-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Compact install button for Home screen and paywall.
 * Automatically hides when already running as an installed standalone app.
 */
export function PwaInstallButton({
  className = "",
  variant = "strip",
}: {
  className?: string;
  variant?: "strip" | "gold" | "outline";
}) {
  const { ready, isInstalled, promptInstall } = usePwaInstallContext();

  if (!ready || isInstalled) return null;

  if (variant === "strip") {
    return (
      <button
        type="button"
        onClick={() => void promptInstall()}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border border-gold/60 bg-pine px-4 py-2.5 text-left text-sm font-bold text-pine-foreground shadow-card transition-colors hover:bg-primary-deep ${className}`}
      >
        <span className="flex items-center gap-2">
          <Download className="size-4 shrink-0 text-gold" />
          मोबाईलवर ॲप इन्स्टॉल करा
        </span>
        <span className="shrink-0 rounded-lg bg-gold px-2.5 py-0.5 text-xs font-extrabold text-gold-foreground">
          इन्स्टॉल
        </span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant={variant === "gold" ? "gold" : "outline"}
      onClick={() => void promptInstall()}
      className={className}
    >
      <Download className="size-4" />
      ॲप इन्स्टॉल करा
    </Button>
  );
}

/**
 * Prominent install card for the Adhik (More) menu.
 */
export function PwaInstallCard() {
  const { ready, isInstalled, promptInstall } = usePwaInstallContext();

  if (!ready) return null;

  if (isInstalled) {
    return (
      <Panel>
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
            <CheckCircle2 className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-primary">ॲप मोबाईलवर इन्स्टॉल आहे</div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              GavRan Farm तुमच्या होम स्क्रीनवरून जलद आणि ऑफलाईन वापरण्यासाठी तयार आहे.
            </p>
          </div>
        </div>
      </Panel>
    );
  }

  return (
    <Panel>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <img
            src="/logo-mark.png"
            alt="GavRan Farm"
            className="size-11 shrink-0 rounded-xl border bg-white object-cover p-0.5"
          />
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-primary">
              मोबाईलवर ॲप इन्स्टॉल करा
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              होम स्क्रीनवर GavRan Farm आयकॉन जोडा — दरवेळी लिंक शोधण्याची गरज नाही, ऑफलाईनही चालते.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="gold"
          onClick={() => void promptInstall()}
          className="w-full shrink-0 font-extrabold sm:w-auto"
        >
          <Download className="size-4" />
          ॲप इन्स्टॉल करा
        </Button>
      </div>
    </Panel>
  );
}

/**
 * Subtle offline notice displayed at the top of content when the device has no internet.
 */
export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="mb-3 flex items-center justify-center gap-2 rounded-2xl border border-gold/50 bg-tint-amber px-3.5 py-2 text-xs font-bold text-tint-amber-ink"
    >
      <WifiOff className="size-4 shrink-0" />
      ऑफलाईन मोड — नोंदी फोनमध्ये सुरक्षित राहतात, इंटरनेट आल्यावर सेव्ह होतील.
    </div>
  );
}
