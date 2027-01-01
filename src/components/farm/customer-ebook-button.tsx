import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createEbookCustomerLinkFn,
  type CreateEbookCustomerLinkClientResult,
} from "@/lib/ebook.functions";
import { useT } from "@/lib/i18n";
import { FREE_EBOOK_BUTTON_LABEL } from "@/lib/plans";
import { getOrCreateDeviceId, getStoredMobileNumber, useProStatus } from "@/lib/pro";
import { cn } from "@/lib/utils";

const DEFAULT_LINK_TTL_MS = 5 * 60 * 1000;

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

type CustomerEbookButtonProps = {
  className?: string;
  label?: string;
  mobileNumber?: string | null;
  size?: "default" | "sm" | "lg" | "xl";
};

/**
 * Requests a short-lived signed auto-unlock URL for verified Annual PRO (₹799)
 * or standalone E-Book (₹99) customers. Keeps any returned token strictly in
 * React memory and renders a safe anchor link. Falls back cleanly if the
 * e-book server has not deployed /api/create-customer-link yet.
 */
export function CustomerEbookButton({
  className,
  label,
  mobileNumber,
  size = "default",
}: CustomerEbookButtonProps) {
  const t = useT();
  const pro = useProStatus();
  const [loading, setLoading] = useState(false);
  const [unlockUrl, setUnlockUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<"token" | "fallback" | null>(null);
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);

  useEffect(() => {
    if (!unlockUrl || !expiresAtMs) return;
    const remaining = expiresAtMs - Date.now();
    if (remaining <= 0) {
      setUnlockUrl(null);
      setMode(null);
      setExpiresAtMs(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setUnlockUrl(null);
      setMode(null);
      setExpiresAtMs(null);
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [unlockUrl, expiresAtMs]);

  const errorMessage = (
    reason: Extract<CreateEbookCustomerLinkClientResult, { ok: false }>["reason"],
  ) => {
    switch (reason) {
      case "unauthorized":
        return t(
          "या मोबाईल नंबरवर सक्रिय वार्षिक PRO किंवा ई-बुक खरेदी सापडली नाही.",
          "No active Annual PRO or E-Book purchase was found for this mobile number.",
          "इस मोबाइल नंबर पर कोई सक्रिय वार्षिक PRO या ई-बुक खरीदारी नहीं मिली।",
        );
      case "device_locked":
        return t(
          "हा प्लॅन दुसऱ्या मोबाईलवर सक्रिय आहे. कृपया ‘आधीच पेमेंट केले?’ मधून या फोनवर परत आणा.",
          "This plan is active on another mobile. Restore it to this phone via ‘Already paid?’.",
          "यह प्लान किसी दूसरे मोबाइल पर सक्रिय है। कृपया ‘पहले भुगतान किया है?’ से इस फ़ोन पर वापस लाएँ।",
        );
      case "upstream_rate_limited":
        return t(
          "जास्त प्रयत्न झाले आहेत. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
          "Too many requests. Please try again in a moment.",
          "बहुत अधिक प्रयास हुए हैं। कृपया कुछ देर बाद फिर प्रयास करें।",
        );
      case "not_configured":
        return t(
          "ई-बुक अनलॉक सेवा सध्या उपलब्ध नाही. कृपया थोड्या वेळाने प्रयत्न करा.",
          "E-book unlock service is currently unavailable. Please try again shortly.",
          "ई-बुक अनलॉक सेवा अभी उपलब्ध नहीं है। कृपया कुछ देर बाद प्रयास करें।",
        );
      default:
        return t(
          "ई-बुक लिंक तयार होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
          "Could not create e-book link. Please try again.",
          "ई-बुक लिंक तैयार नहीं हो सकी। कृपया फिर प्रयास करें।",
        );
    }
  };

  const generateLink = async () => {
    const resolvedMobile = mobileNumber ?? pro.mobileNumber ?? getStoredMobileNumber();
    if (!resolvedMobile) {
      toast.error(
        t(
          "कृपया आधी तुमचा 10-अंकी मोबाईल नंबर टाकून प्लॅन सुरू करा.",
          "Please restore your plan using your 10-digit mobile number first.",
          "कृपया पहले अपना 10-अंकों का मोबाइल नंबर डालकर प्लान शुरू करें।",
        ),
      );
      return;
    }

    setLoading(true);
    try {
      const res = await createEbookCustomerLinkFn({
        data: {
          mobileNumber: resolvedMobile,
          deviceId: getOrCreateDeviceId(),
        },
      });
      if (!res.ok) {
        toast.error(errorMessage(res.reason));
        return;
      }
      if (!isSafeHttpUrl(res.url)) {
        toast.error(errorMessage("invalid_response"));
        return;
      }

      setUnlockUrl(res.url);
      setMode(res.mode);
      if (res.mode === "token") {
        const parsedExpiry = res.expiresAt ? Date.parse(res.expiresAt) : Number.NaN;
        const nextExpiry =
          Number.isFinite(parsedExpiry) && parsedExpiry > Date.now()
            ? parsedExpiry
            : Date.now() + DEFAULT_LINK_TTL_MS;
        setExpiresAtMs(nextExpiry);
        toast.success(
          t(
            "सुरक्षित ई-बुक लिंक तयार झाली आहे. खालील बटणावर क्लिक करून उघडा.",
            "Secure e-book link is ready. Tap the button below to open.",
            "सुरक्षित ई-बुक लिंक तैयार है। खोलने के लिए नीचे दिए गए बटन पर क्लिक करें।",
          ),
        );
      } else {
        setExpiresAtMs(null);
      }
    } catch {
      toast.error(
        t(
          "ई-बुक सर्व्हरशी संपर्क होऊ शकला नाही.",
          "Could not reach the e-book server.",
          "ई-बुक सर्वर से संपर्क नहीं हो सका।",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  if (unlockUrl) {
    return (
      <div className={cn("grid gap-2", className)}>
        <div className="flex items-center gap-2">
          <Button
            asChild
            size={size}
            variant="gold"
            className="h-auto flex-1 whitespace-normal py-2.5 text-xs font-extrabold leading-snug"
          >
            <a href={unlockUrl} target="_blank" rel="noopener noreferrer">
              <BookOpen className="size-4 shrink-0" />
              <span>
                {mode === "token"
                  ? t("आता सर्व 50 धडे उघडा", "Open All 50 Chapters Now", "अभी सभी 50 अध्याय खोलें")
                  : (label ?? t(FREE_EBOOK_BUTTON_LABEL, "📖 Open Your Marathi E-Book", "📖 अपनी मराठी ई-बुक खोलें"))}
              </span>
              <ExternalLink className="size-3.5 shrink-0" />
            </a>
          </Button>
          {mode === "token" ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={loading}
              onClick={() => void generateLink()}
              aria-label={t("नवीन लिंक तयार करा", "Refresh link", "नया लिंक बनाएं")}
              title={t("नवीन लिंक तयार करा", "Refresh link", "नया लिंक बनाएं")}
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            </Button>
          ) : null}
        </div>
        {mode === "token" ? (
          <p className="text-[11px] opacity-80">
            {t(
              "ही तुमची वैयक्तिक सुरक्षित लिंक आहे व ठराविक वेळेनंतर आपोआप कालबाह्य होते.",
              "This is your personal secure link and expires automatically.",
              "यह आपका निजी सुरक्षित लिंक है और तय समय के बाद अपने आप समाप्त हो जाता है।",
            )}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <Button
      type="button"
      size={size}
      variant="gold"
      disabled={loading}
      onClick={() => void generateLink()}
      className={cn("h-auto whitespace-normal py-2.5 text-xs font-extrabold leading-snug", className)}
    >
      {loading ? (
        <Loader2 className="size-4 shrink-0 animate-spin" />
      ) : (
        <BookOpen className="size-4 shrink-0" />
      )}
      <span>
        {loading
          ? t("सुरक्षित लिंक तयार होत आहे…", "Creating secure link…", "सुरक्षित लिंक बन रहा है…")
          : (label ?? t(FREE_EBOOK_BUTTON_LABEL, "📖 Open Your Marathi E-Book", "📖 अपनी मराठी ई-बुक खोलें"))}
      </span>
    </Button>
  );
}
