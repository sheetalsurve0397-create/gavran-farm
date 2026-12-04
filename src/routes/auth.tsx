import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { LogIn } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "फार्म लॉगिन | GavRanFarm" },
      { name: "description", content: "GavRanFarm मालकासाठी लॉगिन: ग्राहकांचे अभिप्राय तपासा आणि भेटींची संख्या पहा." },
      { property: "og:title", content: "फार्म लॉगिन | GavRanFarm" },
      { property: "og:description", content: "GavRanFarm मालकासाठी लॉगिन: ग्राहकांचे अभिप्राय तपासा आणि भेटींची संख्या पहा." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const GOOGLE_G = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
  </svg>
);

function AuthPage() {
  const t = useT();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const go = () => {
      const next = sessionStorage.getItem("gavranfarm:after-login");
      sessionStorage.removeItem("gavranfarm:after-login");
      navigate({ to: next === "/more" ? "/more" : "/owner", replace: true });
    };
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) go();
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) go();
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const oauth = async (provider: "google" | "lovable") => {
    const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (r.error) toast.error(t("लॉगिन झाले नाही. पुन्हा प्रयत्न करा.", "Sign-in failed. Please try again."));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) toast.error(t("ईमेल किंवा पासवर्ड चुकीचा आहे.", "Wrong email or password."));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) toast.error(error.message);
        else if (!data.session) toast.success(t("ईमेलमधील लिंक दाबून खाते पक्के करा.", "Open the link in your email to confirm your account."));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <PageTitle title={t("फार्म लॉगिन", "Farm Login")} sub={t("तुमच्या नोंदी खात्यात सुरक्षित ठेवा", "Keep your records safe in your account")} />
      <Panel>
        <div className="grid gap-2">
          <Button type="button" variant="outline" className="h-11 border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#FFFFFF]" onClick={() => oauth("google")}>
            {GOOGLE_G}
            Continue with Google
          </Button>
          <Button type="button" variant="outline" className="h-11" onClick={() => oauth("lovable")}>
            <LovableMark className="size-[18px]" />
            Continue with Lovable
          </Button>
        </div>
        <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          {t("किंवा ईमेलने", "or with email")}
          <span className="h-px flex-1 bg-border" />
        </div>
        <form onSubmit={onSubmit} className="grid gap-3">
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">{t("ईमेल", "Email")}</span>
            <input className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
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
            {mode === "in" ? t("लॉगिन करा", "Sign in") : t("नवीन खाते बनवा", "Create account")}
          </Button>
        </form>
        <button type="button" className="mt-3 w-full text-center text-sm font-semibold text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? t("पहिल्यांदा? नवीन खाते बनवा", "First time? Create an account") : t("आधीच खाते आहे? लॉगिन करा", "Already have an account? Sign in")}
        </button>
      </Panel>
    </div>
  );
}
