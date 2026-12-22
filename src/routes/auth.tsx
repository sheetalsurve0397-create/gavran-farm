import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Egg, Layers, LogIn, Sparkles, Wallet } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { setDemoMode } from "@/lib/farm/store";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "फार्म लॉगिन | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "GavRan Farm Smart Tracker लॉगिन: पक्षी व्यवस्थापन, अंडी व खाद्य, आणि पैशांचा हिशोब.",
      },
      { property: "og:title", content: "फार्म लॉगिन | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "GavRan Farm Smart Tracker लॉगिन: पक्षी व्यवस्थापन, अंडी व खाद्य, आणि पैशांचा हिशोब.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const GOOGLE_G = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

function AuthPage() {
  const t = useT();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  useEffect(() => {
    const go = () => {
      const next = sessionStorage.getItem("gavranfarm:after-login");
      sessionStorage.removeItem("gavranfarm:after-login");
      navigate({
        to: next === "/more" ? "/more" : next === "/plans" ? "/plans" : "/owner",
        replace: true,
      });
    };
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) go();
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) go();
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const oauth = async (provider: "google") => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth`,
      },
    });
    if (error) {
      toast.error(t("लॉगिन झाले नाही. पुन्हा प्रयत्न करा.", "Sign-in failed. Please try again."));
    }
  };

  const resetPassword = async () => {
    const clean = email.trim();
    if (!clean) {
      toast.error(t("आधी तुमचा ईमेल भरा.", "Enter your email first."));
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(clean, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) {
        toast.error(t("रीसेट लिंक पाठवता आली नाही. पुन्हा प्रयत्न करा.", "Could not send reset link."));
      } else {
        toast.success(
          t(
            "पासवर्ड रीसेट लिंक तुमच्या ईमेलवर पाठवली आहे.",
            "Password reset link sent to your email.",
          ),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) toast.error(t("ईमेल किंवा पासवर्ड चुकीचा आहे.", "Wrong email or password."));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) toast.error(error.message);
        else if (!data.session) {
          toast.success(
            t(
              "ईमेलमधील लिंक दाबून खाते पक्के करा.",
              "Open the link in your email to confirm your account.",
            ),
          );
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const startDemo = () => {
    setDemoMode(true);
    toast.success("Demo Mode सुरू झाला · सराव डेटा लोड केला आहे");
    navigate({ to: "/" });
  };

  return (
    <div className="mx-auto grid max-w-lg gap-4 py-1 animate-rise">
      <div className="overflow-hidden rounded-3xl border border-card-line bg-card shadow-card">
        {/* Top Farm Chickens Banner with Dark Forest Green Tint */}
        <div className="relative min-h-[210px] overflow-hidden bg-pine px-5 pb-10 pt-6 text-pine-foreground sm:px-6 sm:pt-7">
          <img
            src={hensBannerImg}
            alt="शेतातील गावरान कोंबड्या"
            className="absolute inset-0 size-full object-cover object-center opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#0D2920]/80 via-[#133B2E]/82 to-[#133B2E]/96"
          />

          <div className="relative z-10 grid gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/logo-mark.png"
                alt="GavRan Farm लोगो"
                className="size-11 shrink-0 rounded-full border-2 border-gold/60 bg-card shadow-sm"
              />
              <div data-no-translate className="min-w-0">
                <div className="font-brand text-lg font-extrabold leading-tight sm:text-xl">
                  <span>GavRan</span> <span className="text-gold">Farm</span>
                </div>
                <div className="text-[11px] font-bold text-gold/95">SMART TRACKER PRO</div>
              </div>
            </div>

            <div className="pt-1">
              <h1 className="font-display text-2xl font-extrabold leading-snug text-pine-foreground sm:text-[1.7rem]">
                तुमच्या फार्मचा स्मार्ट हिशोब
              </h1>
              <p className="mt-1 text-xs font-medium text-pine-foreground/85">
                मातीचा सुगंध, तंत्रज्ञानाची साथ · gavranfarm.in
              </p>
            </div>
          </div>
        </div>

        {/* Rounded White Card */}
        <div className="relative z-20 -mt-5 rounded-t-3xl bg-card px-5 pb-6 pt-6 sm:px-6">
          <h2 className="text-center font-display text-xl font-extrabold text-primary">
            तुमचा फार्म, तुमच्या हातात
          </h2>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            अंडी, खाद्य, बॅच आणि पैशांचा हिशोब एका सुरक्षित खात्यात ठेवा.
          </p>

          <div className="mt-5 grid gap-3">
            <button
              type="button"
              onClick={() => oauth("google")}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#F2C45A] via-[#F7D174] to-[#E6B138] px-4 py-3 text-sm font-extrabold text-pine shadow-card transition-transform hover:brightness-[0.98] active:scale-[0.99]"
            >
              <span className="grid size-7 place-items-center rounded-full bg-card shadow-xs">
                {GOOGLE_G}
              </span>
              <span>Google ने सुरक्षित लॉगिन करा</span>
            </button>

            <Button
              type="button"
              variant="outline"
              onClick={startDemo}
              className="h-12 rounded-2xl border-2 border-pine/25 bg-background font-bold text-primary hover:bg-tint-green"
            >
              <Sparkles className="size-4 text-gold-deep" />
              Demo Mode (सराव करा)
            </Button>

            <Link
              to="/demo"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-gold/60 bg-tint-amber/60 px-4 py-2.5 text-xs font-extrabold text-tint-amber-ink transition-colors hover:bg-tint-amber sm:text-sm"
            >
              <Sparkles className="size-4 shrink-0 text-gold-deep" />
              <span>मोफत सराव डेमो (Interactive Coach)</span>
            </Link>
          </div>

          {/* 3 Feature Tags */}
          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center gap-1 rounded-xl border border-card-line bg-background px-2 py-2.5 text-center">
              <Layers className="size-4 text-primary" />
              <span className="text-[11px] font-bold leading-tight text-foreground">
                पक्षी व्यवस्थापन
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl border border-card-line bg-background px-2 py-2.5 text-center">
              <Egg className="size-4 text-gold-deep" />
              <span className="text-[11px] font-bold leading-tight text-foreground">
                अंडी व खाद्य
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl border border-card-line bg-background px-2 py-2.5 text-center">
              <Wallet className="size-4 text-tint-green-ink" />
              <span className="text-[11px] font-bold leading-tight text-foreground">
                पैशांचा हिशोब
              </span>
            </div>
          </div>

          {/* Collapsible Email Sign-In */}
          <div className="mt-5 border-t pt-4">
            <button
              type="button"
              onClick={() => setShowEmail((v) => !v)}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              <span>{t("किंवा ईमेलने लॉगिन करा", "Or sign in with email")}</span>
              {showEmail ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </button>

            {showEmail ? (
              <div className="mt-3 grid gap-3">
                <form onSubmit={onSubmit} className="grid gap-3">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold">{t("ईमेल", "Email")}</span>
                    <input
                      className="field"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold">{t("पासवर्ड", "Password")}</span>
                    <input
                      className="field"
                      type="password"
                      required
                      minLength={6}
                      autoComplete={mode === "in" ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </label>
                  <Button type="submit" className="h-11" disabled={busy}>
                    <LogIn />
                    {mode === "in"
                      ? t("लॉगिन करा", "Sign in")
                      : t("नवीन खाते बनवा", "Create account")}
                  </Button>
                </form>
                {mode === "in" ? (
                  <button
                    type="button"
                    disabled={busy}
                    className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-primary"
                    onClick={resetPassword}
                  >
                    {t("पासवर्ड विसरलात?", "Forgot password?")}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="w-full text-center text-sm font-semibold text-primary"
                  onClick={() => setMode(mode === "in" ? "up" : "in")}
                >
                  {mode === "in"
                    ? t("पहिल्यांदा? नवीन खाते बनवा", "First time? Create an account")
                    : t("आधीच खाते आहे? लॉगिन करा", "Already have an account? Sign in")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom Website Link */}
      <div className="text-center">
        <a
          href="https://gavranfarm.in"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
        >
          <span>← GavRan Farm वेबसाइट (gavranfarm.in)</span>
        </a>
      </div>
    </div>
  );
}
