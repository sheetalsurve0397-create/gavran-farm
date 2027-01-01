import {
  Crown,
  Fingerprint,
  KeyRound,
  Lock,
  LockOpen,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  type AutoLockMode,
  changePinLock,
  disableBiometric,
  disablePinLockWithPin,
  enablePinLock,
  isBiometricAvailable,
  isInIframe,
  isValidPinFormat,
  lockAppNow,
  registerBiometric,
  updateAutoLockMode,
  useAppLockConfig,
} from "@/lib/app-lock";
import { useLang } from "@/lib/i18n";

type ActiveFlow = null | "setup" | "change" | "disable";

export function AppLockCard() {
  const lang = useLang();
  const config = useAppLockConfig();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();

  const [flow, setFlow] = useState<ActiveFlow>(null);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [bioSupported, setBioSupported] = useState<boolean | null>(null);
  const [inIframe, setInIframe] = useState(false);
  const [turnOffAlert, setTurnOffAlert] = useState(false);

  const text = (mr: string, hi: string, en: string) =>
    lang === "en" ? en : lang === "hi" ? hi : mr;

  useEffect(() => {
    setInIframe(isInIframe());
    void isBiometricAvailable().then(setBioSupported);
  }, []);

  const clearInputs = () => {
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setFlow(null);
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(newPin)) {
      toast.error(
        text(
          "फक्त 4 किंवा 6 अंकी PIN टाका",
          "केवल 4 या 6 अंकों का PIN डालें",
          "Enter a 4 or 6 digit PIN",
        ),
      );
      return;
    }
    if (newPin !== confirmPin) {
      toast.error(
        text(
          "दोन्ही PIN सारखे नाहीत",
          "दोनों PIN मेल नहीं खाते",
          "Both PINs do not match",
        ),
      );
      return;
    }
    setBusy(true);
    try {
      const ok = await enablePinLock(newPin, unlocked ? config.autoLock : "manual");
      if (ok) {
        toast.success(
          text("ॲप लॉक सुरू झाले", "ऐप लॉक चालू हो गया", "App Lock enabled"),
        );
        clearInputs();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(newPin)) {
      toast.error(
        text(
          "नवीन PIN 4 किंवा 6 अंकी असावा",
          "नया PIN 4 या 6 अंकों का होना चाहिए",
          "New PIN must be 4 or 6 digits",
        ),
      );
      return;
    }
    if (newPin !== confirmPin) {
      toast.error(
        text(
          "नवीन PIN जुळत नाही",
          "नया PIN मेल नहीं खाता",
          "New PINs do not match",
        ),
      );
      return;
    }
    setBusy(true);
    try {
      const res = await changePinLock(currentPin, newPin);
      if (res === "ok") {
        toast.success(
          text("PIN बदलला आहे", "PIN बदल गया है", "PIN updated"),
        );
        clearInputs();
      } else if (res === "locked-out") {
        toast.error(
          text(
            "अनेक चुकीचे प्रयत्न. 30 सेकंदांनी पुन्हा प्रयत्न करा.",
            "कई गलत प्रयास। 30 सेकंड बाद पुनः प्रयास करें।",
            "Too many wrong attempts. Try again in 30 seconds.",
          ),
        );
      } else {
        toast.error(
          text(
            "सध्याचा PIN चुकीचा आहे",
            "मौजूदा PIN गलत है",
            "Current PIN is wrong",
          ),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await disablePinLockWithPin(currentPin);
      if (res === "ok") {
        toast.success(
          text("ॲप लॉक बंद झाले", "ऐप लॉक बंद हो गया", "App Lock disabled"),
        );
        clearInputs();
      } else if (res === "locked-out") {
        toast.error(
          text(
            "अनेक चुकीचे प्रयत्न. 30 सेकंदांनी पुन्हा प्रयत्न करा.",
            "कई गलत प्रयास। 30 सेकंड बाद पुनः प्रयास करें।",
            "Too many wrong attempts. Try again in 30 seconds.",
          ),
        );
      } else {
        toast.error(
          text("चुकीचा PIN", "गलत PIN", "Wrong PIN"),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleBiometric = async (checked: boolean) => {
    if (!checked) {
      disableBiometric();
      toast.success(
        text(
          "फिंगरप्रिंट लॉक बंद केले",
          "फिंगरप्रिंट लॉक बंद किया गया",
          "Fingerprint lock turned off",
        ),
      );
      return;
    }

    if (!unlocked) {
      openUpgradePrompt("biometricLock");
      return;
    }

    setBusy(true);
    try {
      const res = await registerBiometric();
      if (res.ok) {
        toast.success(
          text(
            "फिंगरप्रिंट / फेस लॉक सुरू झाले!",
            "फिंगरप्रिंट / फेस लॉक चालू हो गया!",
            "Fingerprint / Face Lock enabled!",
          ),
        );
      } else if (res.reason === "iframe") {
        toast.error(
          text(
            "फिंगरप्रिंट सेट करण्यासाठी ॲप थेट Chrome/Safari मध्ये किंवा इन्स्टॉल करून उघडा.",
            "फिंगरप्रिंट सेट करने के लिए ऐप सीधे Chrome/Safari में या इंस्टॉल करके खोलें।",
            "Open the app directly in Chrome/Safari or as an installed app to enable Fingerprint.",
          ),
        );
      } else if (res.reason === "unsupported") {
        toast.error(
          text(
            "या फोन/ब्राउझरवर फिंगरप्रिंट (WebAuthn) उपलब्ध नाही. PIN लॉक सुरक्षितपणे सुरू आहे.",
            "इस फ़ोन/ब्राउज़र पर फिंगरप्रिंट उपलब्ध नहीं है। PIN लॉक सुरक्षित रूप से चालू है।",
            "Biometric unlock isn't supported on this device/browser. PIN lock stays active.",
          ),
        );
      } else if (res.reason !== "cancelled") {
        toast.error(
          text(
            "फिंगरप्रिंट सुरू करता आले नाही. पुन्हा प्रयत्न करा.",
            "फिंगरप्रिंट चालू नहीं हो सका। फिर प्रयास करें।",
            "Could not enable fingerprint lock. Please try again.",
          ),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const autoLockOptions: Array<{ id: AutoLockMode; mr: string; hi: string; en: string }> = [
    { id: "immediate", mr: "लगेच", hi: "तुरंत", en: "Immediately" },
    { id: "1m", mr: "1 मिनिट", hi: "1 मिनट", en: "1 min" },
    { id: "5m", mr: "5 मिनिटे", hi: "5 मिनट", en: "5 min" },
    { id: "15m", mr: "15 मिनिटे", hi: "15 मिनट", en: "15 min" },
    { id: "manual", mr: "फक्त ॲप उघडताना", hi: "केवल ऐप खोलने पर", en: "On app open" },
  ];

  return (
    <Panel data-no-translate>
      <SectionHeader
        title={text("ॲप लॉक (PIN व फिंगरप्रिंट)", "ऐप लॉक (PIN और फिंगरप्रिंट)", "App Lock (PIN & Fingerprint)")}
        sub={text(
          "फार्मचे हिशोब व नोंदी या फोनवर PIN किंवा फिंगरप्रिंटने सुरक्षित ठेवा",
          "फार्म का हिसाब और रिकॉर्ड इस फ़ोन पर PIN या फिंगरप्रिंट से सुरक्षित रखें",
          "Protect your farm records on this device with a PIN or fingerprint",
        )}
        right={
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
              config.enabled
                ? "bg-tint-green text-tint-green-ink"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {config.enabled ? <Lock className="size-3.5" /> : <LockOpen className="size-3.5" />}
            {config.enabled
              ? text("चालू", "चालू", "On")
              : text("बंद", "बंद", "Off")}
          </span>
        }
      />

      {!config.enabled ? (
        flow === "setup" ? (
          <form onSubmit={(e) => void handleSetup(e)} className="grid gap-3 rounded-2xl border bg-muted/40 p-3.5">
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold">
                {text("नवीन PIN (4 किंवा 6 अंक)", "नया PIN (4 या 6 अंक)", "New PIN (4 or 6 digits)")}
              </span>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoFocus
                className="field text-center text-lg font-bold"
                placeholder="••••"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold">
                {text("PIN पुन्हा टाका", "PIN दोबारा दर्ज करें", "Confirm PIN")}
              </span>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                className="field text-center text-lg font-bold"
                placeholder="••••"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="soft" onClick={clearInputs}>
                {text("रद्द करा", "रद्द करें", "Cancel")}
              </Button>
              <Button type="submit" disabled={busy}>
                <ShieldCheck />
                {text("लॉक सुरू करा", "लॉक चालू करें", "Enable Lock")}
              </Button>
            </div>
          </form>
        ) : (
          <div className="grid gap-3">
            <p className="rounded-2xl border border-dashed bg-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
              {text(
                "बेसिक PIN लॉक सर्वांसाठी मोफत आहे! फिंगरप्रिंट / फेस लॉक आणि आपोआप लॉक होण्याचे स्मार्ट टायमर PRO प्लॅनमध्ये मिळतात.",
                "बेसिक PIN लॉक सभी के लिए मुफ़्त है! फिंगरप्रिंट / फेस लॉक और स्मार्ट ऑटो-लॉक टाइमर PRO प्लान में उपलब्ध हैं।",
                "Basic PIN lock is free for everyone! Fingerprint / Face Lock and smart auto-lock timers are included in PRO.",
              )}
            </p>
            <Button type="button" size="lg" onClick={() => setFlow("setup")} className="w-full">
              <Lock />
              {text("PIN लॉक सुरू करा", "PIN लॉक चालू करें", "Set Up PIN Lock")}
            </Button>
          </div>
        )
      ) : (
        <div className="grid gap-3">
          {/* Biometric toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/35 p-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
                <Fingerprint className="size-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-foreground">
                  <span>
                    {text("फिंगरप्रिंट / फेस लॉक", "फिंगरप्रिंट / फेस लॉक", "Fingerprint / Face Lock")}
                  </span>
                  {!unlocked ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-gold px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-gold-foreground">
                      <Crown className="size-2.5" />
                      PRO
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {!unlocked
                    ? text(
                        "फिंगरप्रिंट लॉक PRO प्लॅनमध्ये उपलब्ध आहे. तुमचा मोफत PIN लॉक सुरू आहे.",
                        "फिंगरप्रिंट लॉक PRO प्लान में उपलब्ध है। आपका मुफ़्त PIN लॉक चालू है।",
                        "Fingerprint unlock is a PRO feature. Your free PIN lock stays active.",
                      )
                    : inIframe
                      ? text(
                          "प्रीव्ह्यू विंडोमध्ये फिंगरप्रिंट बंद असते — थेट HTTPS ब्राउझर किंवा इन्स्टॉल केलेल्या ॲपमध्ये सुरू करा.",
                          "प्रीव्यू विंडो में फिंगरप्रिंट बंद रहता है — सीधे HTTPS ब्राउज़र या इंस्टॉल किए ऐप में चालू करें।",
                          "Unavailable inside preview iframe — open directly in HTTPS browser or installed app to enable.",
                        )
                      : bioSupported === false
                        ? text(
                            "या डिव्हाइसवर फिंगरप्रिंट उपलब्ध नाही. PIN लॉक सुरू आहे.",
                            "इस डिवाइस पर फिंगरप्रिंट उपलब्ध नहीं है। PIN लॉक चालू है।",
                            "Biometric sensor not available on this device. PIN lock is active.",
                          )
                        : text(
                            "PIN ऐवजी फोनच्या फिंगरप्रिंट किंवा फेस लॉकने लगेच उघडा",
                            "PIN की जगह फ़ोन के फिंगरप्रिंट या फेस लॉक से तुरंत खोलें",
                            "Unlock quickly with your phone's fingerprint or face",
                          )}
                </p>
              </div>
            </div>
            <Switch
              checked={unlocked && config.biometricEnabled}
              disabled={busy}
              onCheckedChange={(checked) => void handleToggleBiometric(checked)}
              aria-label={text("फिंगरप्रिंट लॉक", "फिंगरप्रिंट लॉक", "Fingerprint Lock")}
            />
          </div>

          {/* Auto-lock selector */}
          <div className="grid gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <span>{text("आपोआप लॉक कधी व्हावे?", "अपने आप लॉक कब हो?", "Auto-lock timer")}</span>
              {!unlocked ? (
                <span className="inline-flex items-center gap-0.5 rounded bg-tint-amber px-1.5 py-0.5 text-[10px] font-bold text-tint-amber-ink">
                  <Crown className="size-2.5" />
                  {text("स्मार्ट टायमर PRO", "स्मार्ट टाइमर PRO", "Timers PRO")}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {autoLockOptions.map((opt) => {
                const isProTimer = opt.id !== "manual";
                const lockedOpt = isProTimer && !unlocked;
                const active = unlocked ? config.autoLock === opt.id : opt.id === "manual";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (lockedOpt) {
                        openUpgradePrompt("biometricLock");
                        return;
                      }
                      updateAutoLockMode(opt.id);
                      toast.success(
                        text(
                          "ऑटो-लॉक वेळ जतन झाली",
                          "ऑटो-लॉक समय सहेजा गया",
                          "Auto-lock timer updated",
                        ),
                      );
                    }}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : lockedOpt
                          ? "border-gold/40 bg-tint-amber/30 text-foreground hover:bg-tint-amber/60"
                          : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {lockedOpt ? <Lock className="size-3 text-tint-amber-ink" /> : null}
                    <span>{text(opt.mr, opt.hi, opt.en)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Change / Disable forms */}
          {flow === "change" ? (
            <form onSubmit={(e) => void handleChangePin(e)} className="grid gap-2.5 rounded-2xl border bg-muted/40 p-3.5">
              <label className="grid gap-1">
                <span className="text-xs font-semibold">
                  {text("सध्याचा PIN", "मौजूदा PIN", "Current PIN")}
                </span>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  autoFocus
                  className="field text-center text-lg font-bold"
                  placeholder="••••"
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-semibold">
                  {text("नवीन PIN (4 किंवा 6 अंक)", "नया PIN (4 या 6 अंक)", "New PIN (4 or 6 digits)")}
                </span>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  className="field text-center text-lg font-bold"
                  placeholder="••••"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-semibold">
                  {text("नवीन PIN पुन्हा टाका", "नया PIN दोबारा दर्ज करें", "Confirm new PIN")}
                </span>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  className="field text-center text-lg font-bold"
                  placeholder="••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="soft" onClick={clearInputs}>
                  {text("रद्द", "रद्द", "Cancel")}
                </Button>
                <Button type="submit" disabled={busy}>
                  {text("PIN बदला", "PIN बदलें", "Save PIN")}
                </Button>
              </div>
            </form>
          ) : flow === "disable" ? (
            <form onSubmit={(e) => void handleDisable(e)} className="grid gap-2.5 rounded-2xl border border-destructive/30 bg-tint-rose/40 p-3.5">
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-foreground">
                  {text(
                    "लॉक बंद करण्यासाठी सध्याचा PIN टाका",
                    "लॉक बंद करने के लिए मौजूदा PIN दर्ज करें",
                    "Enter current PIN to disable lock",
                  )}
                </span>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  autoFocus
                  className="field text-center text-lg font-bold"
                  placeholder="••••"
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="soft" onClick={clearInputs}>
                  {text("रद्द", "रद्द", "Cancel")}
                </Button>
                <Button type="submit" variant="destructive" disabled={busy}>
                  {text("लॉक बंद करा", "लॉक बंद करें", "Disable Lock")}
                </Button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Button type="button" variant="soft" size="sm" onClick={() => lockAppNow()}>
                <Lock />
                {text("आत्ताच लॉक करा", "अभी लॉक करें", "Lock Now")}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setFlow("change")}>
                <KeyRound />
                {text("PIN बदला", "PIN बदलें", "Change PIN")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-tint-rose hover:text-destructive"
                onClick={() => setTurnOffAlert(true)}
              >
                <LockOpen />
                {text("लॉक बंद करा", "लॉक बंद करें", "Turn Off")}
              </Button>
            </div>
          )}
        </div>
      )}

      <AlertDialog open={turnOffAlert} onOpenChange={setTurnOffAlert}>
        <AlertDialogContent data-no-translate>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {text("ॲप लॉक बंद करायचे का?", "ऐप लॉक बंद करना है?", "Turn off App Lock?")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {text(
                "बंद केल्यावर या फोनवर कोणीही तुमचे फार्म हिशोब पाहू शकेल.",
                "बंद करने पर इस फ़ोन पर कोई भी आपका फार्म हिसाब देख सकेगा।",
                "Turning off App Lock allows anyone using this phone to open your farm records.",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{text("रद्द", "रद्द", "Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setTurnOffAlert(false);
                setFlow("disable");
              }}
            >
              {text("पुढे जा", "आगे बढ़ें", "Continue")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}
