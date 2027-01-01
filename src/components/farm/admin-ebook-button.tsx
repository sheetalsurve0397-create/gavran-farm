import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createEbookAdminLinkFn, type CreateEbookAdminLinkClientResult } from "@/lib/ebook.functions";
import { useT } from "@/lib/i18n";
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

type AdminEbookButtonProps = {
  className?: string;
  label?: string;
  adminName?: string;
};

/**
 * Requests a short-lived signed auto-unlock URL from the server for verified admins.
 * Keeps the returned token strictly in React memory and renders a safe anchor link.
 */
export function AdminEbookButton({ className, label, adminName = "Admin" }: AdminEbookButtonProps) {
  const t = useT();
  const [loading, setLoading] = useState(false);
  const [unlockUrl, setUnlockUrl] = useState<string | null>(null);
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);

  useEffect(() => {
    if (!unlockUrl || !expiresAtMs) return;
    const remaining = expiresAtMs - Date.now();
    if (remaining <= 0) {
      setUnlockUrl(null);
      setExpiresAtMs(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setUnlockUrl(null);
      setExpiresAtMs(null);
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [unlockUrl, expiresAtMs]);

  const errorMessage = (reason: Extract<CreateEbookAdminLinkClientResult, { ok: false }>["reason"]) => {
    switch (reason) {
      case "not_configured":
        return t(
          "GAVRANFARM_ADMIN_CODE (किंवा GAVRANFARM_APP_API_KEY) सर्व्हरवर सेट केलेले नाही.",
          "GAVRANFARM_ADMIN_CODE (or GAVRANFARM_APP_API_KEY) is not configured on the server.",
          "GAVRANFARM_ADMIN_CODE (या GAVRANFARM_APP_API_KEY) सर्वर पर सेट नहीं है।",
        );
      case "unauthorized":
        return t(
          "ही लिंक फक्त पडताळलेल्या Admin खात्यासाठी उपलब्ध आहे.",
          "This link is only available to verified admin accounts.",
          "यह लिंक केवल सत्यापित एडमिन खाते के लिए उपलब्ध है।",
        );
      case "upstream_unauthorized":
        return t(
          "ई-बुक सर्व्हरने Admin कोड नाकारला. दोन्ही ॲपमध्ये एकच कोड सेट आहे का ते तपासा.",
          "The e-book server rejected the admin code. Check that both apps share the same secret.",
          "ई-बुक सर्वर ने एडमिन कोड अस्वीकार कर दिया। जांचें कि दोनों ऐप में एक ही कोड सेट है।",
        );
      case "upstream_rate_limited":
        return t(
          "जास्त प्रयत्न झाले आहेत. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
          "Too many requests. Please try again in a moment.",
          "बहुत अधिक प्रयास हुए हैं। कृपया कुछ देर बाद फिर प्रयास करें।",
        );
      default:
        return t(
          "ई-बुक लिंक तयार होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
          "Could not create e-book unlock link. Please try again.",
          "ई-बुक अनलॉक लिंक तैयार नहीं हो सकी। कृपया फिर प्रयास करें।",
        );
    }
  };

  const generateLink = async () => {
    setLoading(true);
    try {
      const res = await createEbookAdminLinkFn({ data: { name: adminName } });
      if (!res.ok) {
        toast.error(errorMessage(res.reason));
        return;
      }
      if (!isSafeHttpUrl(res.url)) {
        toast.error(errorMessage("invalid_response"));
        return;
      }
      const parsedExpiry = res.expiresAt ? Date.parse(res.expiresAt) : Number.NaN;
      const nextExpiry =
        Number.isFinite(parsedExpiry) && parsedExpiry > Date.now()
          ? parsedExpiry
          : Date.now() + DEFAULT_LINK_TTL_MS;
      setUnlockUrl(res.url);
      setExpiresAtMs(nextExpiry);
      toast.success(
        t(
          "सुरक्षित ई-बुक लिंक तयार झाली आहे. खालील बटणावर क्लिक करून उघडा.",
          "Secure e-book link is ready. Click the button below to open.",
          "सुरक्षित ई-बुक लिंक तैयार है। खोलने के लिए नीचे दिए गए बटन पर क्लिक करें।",
        ),
      );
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
            variant="gold"
            className="h-auto flex-1 whitespace-normal py-2.5 text-xs font-extrabold leading-snug"
          >
            <a href={unlockUrl} target="_blank" rel="noopener noreferrer">
              <BookOpen className="size-4 shrink-0" />
              <span>
                {t(
                  "आता सर्व 50 धडे उघडा",
                  "Open All 50 Chapters Now",
                  "अभी सभी 50 अध्याय खोलें",
                )}
              </span>
              <ExternalLink className="size-3.5 shrink-0" />
            </a>
          </Button>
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
        </div>
        <p className="text-[11px] opacity-80">
          {t(
            "ही सुरक्षित अल्प-काळ लिंक आहे व ठराविक वेळेनंतर आपोआप कालबाह्य होते.",
            "This secure link is short-lived and expires automatically.",
            "यह सुरक्षित लिंक थोड़े समय के लिए मान्य है और अपने आप समाप्त हो जाती है।",
          )}
        </p>
      </div>
    );
  }

  return (
    <Button
      type="button"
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
          : (label ?? t("ई-बुक उघडा", "Open E-Book", "ई-बुक खोलें"))}
      </span>
    </Button>
  );
}
