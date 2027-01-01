import { Delete, Fingerprint, Lock, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  getRemainingLockoutSeconds,
  handleVisibilityChange,
  isInIframe,
  MAX_FAILED_ATTEMPTS,
  resetAppLock,
  useAppLockConfig,
  useIsAppLocked,
  verifyBiometric,
  verifyPin,
} from "@/lib/app-lock";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { useFarm } from "@/lib/farm/store";
import { useLang } from "@/lib/i18n";

export function AppLockOverlay() {
  const lang = useLang();
  const config = useAppLockConfig();
  const locked = useIsAppLocked();
  const { unlocked: proUnlocked } = useUpgradePrompt();
  const farmData = useFarm();

  const canUseBiometric = config.biometricEnabled && proUnlocked;

  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [resetOpen, setResetOpen] = useState(false);
  const [shake, setShake] = useState(false);

  const autoBioTriedRef = useRef(false);

  // Lock the entire app whenever the owner has enabled App Lock on this device.
  // Default state is disabled so visitors and search crawlers are never blocked.
  const visible = config.enabled && locked;

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  useEffect(() => {
    const onVisibility = () => handleVisibilityChange(proUnlocked);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [proUnlocked]);

  // Countdown timer when temporarily locked out after wrong attempts
  useEffect(() => {
    if (!visible) return;
    const sync = () => setCooldownSec(getRemainingLockoutSeconds(config));
    sync();
    if (!config.lockoutUntil) return;
    const id = window.setInterval(sync, 500);
    return () => window.clearInterval(id);
  }, [visible, config]);

  // Reset transient input state when overlay opens/closes
  useEffect(() => {
    if (!visible) {
      setPin("");
      setErrorMsg("");
      autoBioTriedRef.current = false;
    }
  }, [visible]);

  const text = (mr: string, hi: string, en: string) =>
    lang === "en" ? en : lang === "hi" ? hi : mr;

  const triggerBiometric = useCallback(async () => {
    if (!canUseBiometric || biometricBusy || cooldownSec > 0) return;
    if (isInIframe()) {
      setErrorMsg(
        text(
          "फिंगरप्रिंट थेट HTTPS ब्राउझर किंवा इन्स्टॉल केलेल्या ॲपमध्ये चालेल. आत्ता PIN वापरा.",
          "फिंगरप्रिंट सीधे HTTPS ब्राउज़र या इंस्टॉल किए गए ऐप में चलेगा। अभी PIN उपयोग करें।",
          "Fingerprint works in a top-level HTTPS browser or installed app. Use your PIN here.",
        ),
      );
      return;
    }
    setBiometricBusy(true);
    setErrorMsg("");
    try {
      const res = await verifyBiometric();
      if (!res.ok) {
        if (res.reason === "iframe") {
          setErrorMsg(
            text(
              "फिंगरप्रिंट थेट ब्राउझर/ॲपमध्ये चालेल. PIN टाकून उघडा.",
              "फिंगरप्रिंट सीधे ब्राउज़र/ऐप में चलेगा। PIN डालकर खोलें।",
              "Fingerprint requires opening the app directly. Enter your PIN to unlock.",
            ),
          );
        } else if (res.reason === "unsupported") {
          setErrorMsg(
            text(
              "या डिव्हाइसवर फिंगरप्रिंट उपलब्ध नाही. PIN वापरा.",
              "इस डिवाइस पर फिंगरप्रिंट उपलब्ध नहीं है। PIN उपयोग करें।",
              "Biometric unlock isn't available on this device. Use your PIN.",
            ),
          );
        } else if (res.reason === "error") {
          setErrorMsg(
            text(
              "फिंगरप्रिंट तपासता आले नाही. कृपया PIN टाका.",
              "फिंगरप्रिंट सत्यापित नहीं हो सका। कृपया PIN डालें।",
              "Could not verify fingerprint. Please enter your PIN.",
            ),
          );
        }
      }
    } finally {
      setBiometricBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canUseBiometric, biometricBusy, cooldownSec, lang]);

  // Offer biometric prompt once automatically when lock screen appears outside iframe
  useEffect(() => {
    if (!visible || !canUseBiometric || autoBioTriedRef.current || cooldownSec > 0) return;
    if (isInIframe()) return;
    autoBioTriedRef.current = true;
    const t = window.setTimeout(() => {
      void triggerBiometric();
    }, 250);
    return () => window.clearTimeout(t);
  }, [visible, canUseBiometric, cooldownSec, triggerBiometric]);

  const submitPin = useCallback(
    async (nextPin: string) => {
      if (verifying || cooldownSec > 0) return;
      setVerifying(true);
      try {
        const res = await verifyPin(nextPin);
        if (res === "ok") {
          setPin("");
          setErrorMsg("");
          return;
        }
        setPin("");
        setShake(true);
        window.setTimeout(() => setShake(false), 380);
        if (res === "locked-out") {
          setErrorMsg(
            text(
              `${MAX_FAILED_ATTEMPTS} चुकीचे प्रयत्न झाले. 30 सेकंदांनी पुन्हा प्रयत्न करा.`,
              `${MAX_FAILED_ATTEMPTS} गलत प्रयास हुए। 30 सेकंड बाद पुनः प्रयास करें।`,
              `Too many wrong attempts. Please wait 30 seconds and try again.`,
            ),
          );
        } else {
          setErrorMsg(
            text(
              "चुकीचा PIN. कृपया पुन्हा प्रयत्न करा.",
              "गलत PIN। कृपया फिर से कोशिश करें।",
              "Wrong PIN. Please try again.",
            ),
          );
        }
      } finally {
        setVerifying(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [verifying, cooldownSec, lang],
  );

  const pressDigit = useCallback(
    (digit: string) => {
      if (verifying || cooldownSec > 0) return;
      setErrorMsg("");
      setPin((prev) => {
        if (prev.length >= config.pinLength) return prev;
        const next = prev + digit;
        if (next.length === config.pinLength) {
          void submitPin(next);
        }
        return next;
      });
    },
    [verifying, cooldownSec, config.pinLength, submitPin],
  );

  const pressBackspace = useCallback(() => {
    if (verifying || cooldownSec > 0) return;
    setErrorMsg("");
    setPin((prev) => prev.slice(0, -1));
  }, [verifying, cooldownSec]);

  // Support physical keyboard digits when lock screen is visible
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (resetOpen) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        pressDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        pressBackspace();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, resetOpen, pressDigit, pressBackspace]);

  if (!visible) return null;

  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <div
      data-no-translate
      role="dialog"
      aria-modal="true"
      aria-label={text("ॲप लॉक", "ऐप लॉक", "App Lock")}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-pine px-5 py-8 text-pine-foreground"
    >
      <div className="flex w-full max-w-xs flex-col items-center">
        <div className="relative mb-4 grid size-16 place-items-center rounded-2xl border border-gold/40 bg-card/10 shadow-card">
          <img
            src="/logo-mark.png"
            alt="GavRan Farm"
            className="size-11 rounded-xl object-contain"
          />
          <span className="absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-gold text-gold-foreground shadow">
            <Lock className="size-3.5" />
          </span>
        </div>

        <h1 className="text-center font-display text-xl font-bold text-pine-foreground">
          {text("GavRan Farm लॉक आहे", "GavRan Farm लॉक है", "GavRan Farm is Locked")}
        </h1>
        <p className="mt-1 text-center text-xs text-pine-foreground/75">
          {farmData.settings.farmName ? `${farmData.settings.farmName} · ` : ""}
          {text(
            `${config.pinLength} अंकी PIN टाका`,
            `${config.pinLength} अंकों का PIN दर्ज करें`,
            `Enter your ${config.pinLength}-digit PIN`,
          )}
        </p>

        {/* PIN dots */}
        <div
          className={`mt-6 flex items-center justify-center gap-3.5 ${
            shake ? "animate-[pulse_0.18s_ease-in-out_2]" : ""
          }`}
          aria-live="polite"
        >
          {Array.from({ length: config.pinLength }).map((_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`size-4 rounded-full border-2 transition-all ${
                  filled
                    ? "scale-110 border-gold bg-gold"
                    : "border-pine-foreground/40 bg-transparent"
                }`}
              />
            );
          })}
        </div>

        {/* Status / error line */}
        <div className="mt-4 min-h-9 text-center text-xs font-medium">
          {cooldownSec > 0 ? (
            <span className="text-gold">
              {text(
                `कृपया ${cooldownSec} सेकंद थांबा आणि पुन्हा प्रयत्न करा`,
                `कृपया ${cooldownSec} सेकंड प्रतीक्षा करें और फिर प्रयास करें`,
                `Please wait ${cooldownSec}s before trying again`,
              )}
            </span>
          ) : errorMsg ? (
            <span className="text-[#ffd2cd]">{errorMsg}</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-pine-foreground/65">
              <ShieldCheck className="size-3.5 text-gold" />
              {text(
                "तुमच्या फार्मचा डेटा सुरक्षित आहे",
                "आपके फार्म का डेटा सुरक्षित है",
                "Your farm records are protected",
              )}
            </span>
          )}
        </div>

        {/* Numeric keypad */}
        <div className="mt-3 grid w-full grid-cols-3 gap-3">
          {digits.map((d) => (
            <button
              key={d}
              type="button"
              disabled={cooldownSec > 0 || verifying}
              onClick={() => pressDigit(d)}
              className="grid h-16 place-items-center rounded-2xl border border-pine-foreground/15 bg-card/10 font-display text-2xl font-bold text-pine-foreground transition active:scale-95 hover:bg-card/20 disabled:opacity-40"
            >
              {d}
            </button>
          ))}

          {canUseBiometric ? (
            <button
              type="button"
              disabled={cooldownSec > 0 || biometricBusy}
              onClick={() => void triggerBiometric()}
              aria-label={text("फिंगरप्रिंटने उघडा", "फिंगरप्रिंट से खोलें", "Unlock with fingerprint")}
              title={text("फिंगरप्रिंट", "फिंगरप्रिंट", "Fingerprint")}
              className="grid h-16 place-items-center rounded-2xl border border-gold/40 bg-gold/15 text-gold transition active:scale-95 hover:bg-gold/25 disabled:opacity-40"
            >
              <Fingerprint className="size-7" />
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            disabled={cooldownSec > 0 || verifying}
            onClick={() => pressDigit("0")}
            className="grid h-16 place-items-center rounded-2xl border border-pine-foreground/15 bg-card/10 font-display text-2xl font-bold text-pine-foreground transition active:scale-95 hover:bg-card/20 disabled:opacity-40"
          >
            0
          </button>

          <button
            type="button"
            disabled={cooldownSec > 0 || verifying || pin.length === 0}
            onClick={pressBackspace}
            aria-label={text("एक अंक पुसा", "एक अंक मिटाएं", "Delete digit")}
            className="grid h-16 place-items-center rounded-2xl border border-pine-foreground/10 bg-transparent text-pine-foreground/85 transition active:scale-95 hover:bg-card/10 disabled:opacity-30"
          >
            <Delete className="size-6" />
          </button>
        </div>

        {canUseBiometric ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={cooldownSec > 0 || biometricBusy}
            onClick={() => void triggerBiometric()}
            className="mt-4 text-xs text-gold hover:bg-card/10 hover:text-gold"
          >
            <Fingerprint className="size-4" />
            {text(
              "फिंगरप्रिंट / फेस लॉकने उघडा",
              "फिंगरप्रिंट / फेस लॉक से खोलें",
              "Unlock with Fingerprint / Face",
            )}
          </Button>
        ) : null}

        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="mt-4 text-xs text-pine-foreground/65 underline underline-offset-4 hover:text-pine-foreground"
        >
          {text("PIN विसरलात?", "PIN भूल गए?", "Forgot PIN?")}
        </button>
      </div>

      {resetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          data-no-translate
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl">
            <h2 className="font-display text-lg font-bold text-foreground">
              {text("ॲप लॉक रीसेट करायचे का?", "ऐप लॉक रीसेट करना है?", "Reset App Lock?")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {text(
                "यामुळे फक्त या डिव्हाइसवरील PIN व फिंगरप्रिंट लॉक बंद होईल. तुमच्या फार्मच्या नोंदी सुरक्षित राहतील.",
                "इससे केवल इस डिवाइस का PIN और फिंगरप्रिंट लॉक बंद होगा। आपके फार्म के सभी रिकॉर्ड सुरक्षित रहेंगे।",
                "This only removes the local PIN and fingerprint lock on this device. All your farm records remain safe.",
              )}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setResetOpen(false)}>
                {text("रद्द", "रद्द", "Cancel")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  setResetOpen(false);
                  resetAppLock();
                }}
              >
                {text("लॉक रीसेट करा", "लॉक रीसेट करें", "Reset Lock")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
