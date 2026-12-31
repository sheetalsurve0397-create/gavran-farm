import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, LogIn, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useT, useTranslationReady } from "@/lib/i18n";
import { ensureDefaultFreePlan } from "@/lib/pro";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () =>
    buildPageHead({
      title: "Admin लॉगिन | Admin Sign In · GavRan Farm",
      description: "GavRan Farm Admin साठी सुरक्षित प्रवेश पान. Secure admin sign-in page.",
      path: "/auth",
      robots: "noindex, nofollow",
      twitterCard: "summary",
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
  useTranslationReady();
  const t = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  useEffect(() => {
    const go = () => {
      ensureDefaultFreePlan();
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

  const isUnconfigured = (err: { message?: string } | null | undefined) =>
    Boolean(err?.message?.includes("not configured"));

  const oauth = async (provider: "google") => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth`,
        },
      });
      if (error) {
        toast.error(
          isUnconfigured(error)
            ? t(
                "या वातावरणात Admin लॉगिन (Supabase) कॉन्फिगर केलेले नाही.",
                "Admin login (Supabase) is not configured in this environment.",
                "इस वातावरण में Admin लॉगिन (Supabase) कॉन्फ़िगर नहीं है।",
              )
            : t("लॉगिन झाले नाही. पुन्हा प्रयत्न करा.", "Sign-in failed. Please try again."),
        );
      }
    } catch {
      toast.error(t("लॉगिन झाले नाही. पुन्हा प्रयत्न करा.", "Sign-in failed. Please try again."));
    }
  };

  const resetPassword = async () => {
    const clean = email.trim();
    if (!clean) {
      toast.error(t("आधी Admin ईमेल भरा.", "Enter the admin email first."));
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(clean, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) {
        toast.error(
          isUnconfigured(error)
            ? t(
                "या वातावरणात ईमेल रीसेट (Supabase) कॉन्फिगर केलेले नाही.",
                "Password reset (Supabase) is not configured in this environment.",
                "इस वातावरण में पासवर्ड रीसेट (Supabase) कॉन्फ़िगर नहीं है।",
              )
            : t("रीसेट लिंक पाठवता आली नाही. पुन्हा प्रयत्न करा.", "Could not send reset link."),
        );
      } else {
        toast.success(t("रीसेट लिंक ईमेलवर पाठवली आहे.", "Reset link sent."));
      }
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        toast.error(
          isUnconfigured(error)
            ? t(
                "या वातावरणात Admin लॉगिन (Supabase) कॉन्फिगर केलेले नाही.",
                "Admin login (Supabase) is not configured in this environment.",
                "इस वातावरण में Admin लॉगिन (Supabase) कॉन्फ़िगर नहीं है।",
              )
            : t("ईमेल किंवा पासवर्ड चुकीचा आहे.", "Wrong email or password."),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-lg gap-4 py-1 animate-rise">
      <div className="overflow-hidden rounded-3xl border border-card-line bg-card shadow-card">
        <div className="relative min-h-[175px] overflow-hidden bg-pine px-5 pb-10 pt-6 text-pine-foreground sm:px-6">
          <img
            src={hensBannerImg}
            alt="GavRan Farm"
            className="absolute inset-0 size-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#0D2920]/85 via-[#133B2E]/88 to-[#133B2E]/98"
          />

          <div className="relative z-10 grid gap-2.5">
            <div className="flex items-center gap-3">
              <img
                src="/logo-mark.png"
                alt="GavRan Farm लोगो"
                className="size-10 shrink-0 rounded-full border-2 border-gold/60 bg-card shadow-sm"
              />
              <div data-no-translate className="min-w-0">
                <div className="font-brand text-lg font-extrabold leading-tight">
                  <span>GavRan</span> <span className="text-gold">Farm</span>
                </div>
                <div className="text-[11px] font-bold text-gold/95">ADMIN ONLY</div>
              </div>
            </div>
            <h1 className="font-display text-2xl font-extrabold leading-snug text-pine-foreground">
              Admin प्रवेश
            </h1>
          </div>
        </div>

        <div className="relative z-20 -mt-5 rounded-t-3xl bg-card px-5 pb-6 pt-6 sm:px-6">
          <div className="mb-4 rounded-xl border border-gold/50 bg-tint-amber/70 px-3 py-2.5 text-center text-xs font-bold text-tint-amber-ink">
            हे पान फक्त Admin साठी आहे. ग्राहकांना येथे लॉगिनची गरज नाही —{" "}
            <Link to="/plans" className="underline">
              फक्त 10-अंकी मोबाईल नंबरने प्लॅन अनलॉक करा
            </Link>
            .
          </div>

          <div className="grid gap-3">
            <button
              type="button"
              onClick={() => oauth("google")}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#F2C45A] via-[#F7D174] to-[#E6B138] px-4 py-3 text-sm font-extrabold text-pine shadow-card transition-transform hover:brightness-[0.98] active:scale-[0.99]"
            >
              <span className="grid size-7 place-items-center rounded-full bg-card shadow-xs">
                {GOOGLE_G}
              </span>
              <span>Admin Google प्रवेश</span>
            </button>

            <Button asChild variant="outline" className="h-11 rounded-2xl">
              <Link to="/plans">
                <ShieldCheck className="size-4 text-primary" />
                ग्राहक आहात? मोबाईल नंबरने अनलॉक करा
              </Link>
            </Button>
          </div>

          <div className="mt-5 border-t pt-4">
            <button
              type="button"
              onClick={() => setShowEmail((v) => !v)}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              <span>{t("Admin ईमेल / पासवर्ड", "Admin email / password")}</span>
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
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </label>
                  <Button type="submit" className="h-11" disabled={busy}>
                    <LogIn />
                    {t("प्रवेश करा", "Sign in")}
                  </Button>
                </form>
                <button
                  type="button"
                  disabled={busy}
                  className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-primary"
                  onClick={resetPassword}
                >
                  {t("पासवर्ड विसरलात?", "Forgot password?")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
