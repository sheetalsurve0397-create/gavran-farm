import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, Check, LogOut, MessageSquareText, ShieldAlert, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminEbookButton } from "@/components/farm/admin-ebook-button";
import { EmptyNote, PageTitle, Panel, SectionHeader, StatCard } from "@/components/farm/ui-bits";
import { Stars } from "@/components/site/stars";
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
import { supabase } from "@/integrations/supabase/client";
import { flushCloudSyncNow } from "@/lib/farm/cloud-sync";
import { formatDate } from "@/lib/farm/dates";
import { fmtNum } from "@/lib/farm/format";
import { useT } from "@/lib/i18n";
import { setAdminAccess } from "@/lib/pro";
import { approveReview, deleteReview, fetchAllReviews, pendingCount, reviewKeys, type Review } from "@/lib/site/reviews";
import { useVisitorCount } from "@/lib/site/visitors";
import { cn } from "@/lib/utils";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/owner")({
  head: () =>
    buildPageHead({
      title: "फार्म डॅशबोर्ड | Owner Dashboard · GavRan Farm",
      description:
        "ग्राहकांचे अभिप्राय मंजूर करा किंवा काढा आणि वेबसाइट भेटींची संख्या पहा. Owner moderation dashboard.",
      path: "/owner",
      robots: "noindex, nofollow",
      twitterCard: "summary",
    }),
  component: OwnerDashboard,
});

function useIsOwner(userId: string) {
  return useQuery({
    queryKey: ["is-owner", userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (error) throw error;
      const isAdmin = data === true;
      setAdminAccess(isAdmin);
      return isAdmin;
    },
  });
}

function OwnerDashboard() {
  const t = useT();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const owner = useIsOwner(user.id);

  const signOut = async () => {
    await flushCloudSyncNow();
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-start justify-between gap-3">
        <PageTitle title={t("फार्म डॅशबोर्ड", "Farm Dashboard")} sub={user.email ?? ""} />
        <Button variant="outline" size="sm" onClick={signOut}>
          <LogOut />
          {t("बाहेर पडा", "Sign out")}
        </Button>
      </div>
      {owner.isLoading ? (
        <p className="text-sm text-muted-foreground">{t("लोड होत आहे…", "Loading…")}</p>
      ) : owner.isError ? (
        <Panel className="bg-tint-rose">
          <div className="flex gap-3 text-sm text-tint-rose-ink">
            <ShieldAlert className="size-5 shrink-0" />
            <span>
              {t(
                "मालक तपासणी (has_role) पूर्ण झाली नाही. Supabase मध्ये migrations / database तपासणी करा.",
                "Could not verify owner role (has_role). Please check Supabase migrations and database setup.",
                "मालिक जांच (has_role) पूरी नहीं हो सकी। कृपया Supabase migrations और डेटाबेस सेटअप जांचें।",
              )}
            </span>
          </div>
        </Panel>
      ) : owner.data ? (
        <OwnerContent />
      ) : (
        <Panel className="bg-tint-rose">
          <div className="flex gap-3 text-sm text-tint-rose-ink">
            <ShieldAlert className="size-5 shrink-0" />
            <span>{t("हे खाते फार्म मालकाचे नाही. मालकाच्या ईमेलने लॉगिन करा.", "This account is not the farm owner. Sign in with the owner's email.")}</span>
          </div>
        </Panel>
      )}
    </div>
  );
}

function OwnerContent() {
  const t = useT();
  const qc = useQueryClient();
  const visitors = useVisitorCount();
  const reviews = useQuery({ queryKey: reviewKeys.all, queryFn: fetchAllReviews });
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [toDelete, setToDelete] = useState<Review | null>(null);
  const all = reviews.data ?? [];
  const pending = pendingCount(all);
  const shown = all.filter((r) => r.status === tab);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["reviews"] });
  };
  const approve = useMutation({
    mutationFn: approveReview,
    onSuccess: () => {
      toast.success(t("अभिप्राय प्रसिद्ध झाला", "Review published"));
      refresh();
    },
    onError: () => toast.error(t("बदल झाला नाही", "Could not update")),
  });
  const remove = useMutation({
    mutationFn: deleteReview,
    onSuccess: () => {
      toast.success(t("अभिप्राय काढला", "Review deleted"));
      refresh();
    },
    onError: () => toast.error(t("काढता आला नाही", "Could not delete")),
  });

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label={t("एकूण भेटी", "Total Visitors")} value={visitors.data != null ? fmtNum(visitors.data) : "—"} icon={Users} tint="sky" />
        <StatCard label={t("तपासणी बाकी", "Pending reviews")} value={fmtNum(pending)} icon={MessageSquareText} tint="rose" />
      </div>

      <Panel className="border-gold/70 bg-pine text-pine-foreground">
        <div className="grid gap-3 sm:flex sm:items-center sm:justify-between">
          <div className="grid gap-1">
            <div className="flex items-center gap-2 font-display text-base font-bold text-gold">
              <BookOpen className="size-4 shrink-0" />
              <span>{t("संपूर्ण मराठी ई-बुक (Admin प्रवेश)", "Full Marathi E-Book (Admin Access)", "संपूर्ण मराठी ई-बुक (एडमिन एक्सेस)")}</span>
            </div>
            <p className="text-xs text-pine-foreground/85">
              {t(
                "कोणताही कोड न टाकता सर्व 50 धडे सुरक्षित अल्प-काळ लिंकने थेट उघडा.",
                "Open all 50 chapters directly via a secure short-lived link with no code entry.",
                "बिना कोई कोड डाले सुरक्षित अस्थायी लिंक से सभी 50 अध्याय सीधे खोलें।",
              )}
            </p>
          </div>
          <AdminEbookButton className="w-full sm:w-auto sm:min-w-44" />
        </div>
      </Panel>

      <Panel>
        <SectionHeader
          title={t("अभिप्राय व्यवस्थापन", "Manage Reviews")}
          sub={t("मंजूर केलेले अभिप्रायच सर्वांना दिसतात", "Only approved reviews are shown publicly")}
          right={
            pending > 0 ? (
              <span
                aria-label={t(`${pending} अभिप्राय तपासणी बाकी`, `${pending} pending reviews`)}
                className="grid min-w-7 place-items-center rounded-full bg-destructive px-2 py-0.5 text-sm font-bold text-destructive-foreground"
              >
                {pending}
              </span>
            ) : null
          }
        />
        <div className="mb-3 grid grid-cols-2 rounded-xl bg-muted p-1" role="tablist">
          {(["pending", "approved"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-muted-foreground",
                tab === k && "bg-card text-primary shadow-card",
              )}
            >
              {k === "pending" ? t("तपासणी बाकी", "Pending") : t("मंजूर", "Approved")}
              {k === "pending" && pending > 0 ? (
                <span className="grid min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-xs font-bold text-destructive-foreground">{pending}</span>
              ) : null}
            </button>
          ))}
        </div>

        {reviews.isLoading ? (
          <p className="text-sm text-muted-foreground">{t("लोड होत आहे…", "Loading…")}</p>
        ) : reviews.isError ? (
          <EmptyNote>{t("अभिप्राय लोड झाले नाहीत. इंटरनेट तपासा.", "Could not load reviews. Check your internet.")}</EmptyNote>
        ) : shown.length === 0 ? (
          <EmptyNote>{tab === "pending" ? t("तपासणीसाठी कोणताही अभिप्राय नाही.", "No reviews waiting for approval.") : t("अजून मंजूर अभिप्राय नाही.", "No approved reviews yet.")}</EmptyNote>
        ) : (
          <ul className="grid gap-3">
            {shown.map((r) => (
              <li key={r.id} className="rounded-2xl border bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold">{r.name}</span>
                  <Stars value={r.rating} size="size-3.5" />
                </div>
                <div className="text-xs text-muted-foreground">
                  {r.place} · {formatDate(r.created_at.slice(0, 10))}
                </div>
                <p className="mt-1.5 whitespace-pre-line break-words text-sm">{r.comment}</p>
                <div className="mt-3 flex justify-end gap-2">
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => setToDelete(r)}>
                    <Trash2 />
                    {t("काढा", "Delete")}
                  </Button>
                  {r.status === "pending" ? (
                    <Button size="sm" disabled={approve.isPending} onClick={() => approve.mutate(r.id)}>
                      <Check />
                      {t("मंजूर करा", "Approve")}
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <AlertDialog open={toDelete != null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("हा अभिप्राय काढायचा?", "Delete this review?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete ? `${toDelete.name} · ${toDelete.place}` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("रद्द", "Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) remove.mutate(toDelete.id);
                setToDelete(null);
              }}
            >
              {t("काढा", "Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
