import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, MessageSquareQuote, PenLine } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { EmptyNote, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/farm/dates";
import { useT } from "@/lib/i18n";
import { averageRating, fetchApprovedReviews, reviewKeys, reviewSchema, submitReview } from "@/lib/site/reviews";
import { StarPicker, Stars } from "./stars";

function ReviewForm({ onDone }: { onDone: () => void }) {
  const t = useT();
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const send = useMutation({ mutationFn: submitReview, onSuccess: onDone });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = reviewSchema.safeParse({ name, place, rating, comment });
    if (!parsed.success) {
      toast.error(rating === 0 ? t("कृपया स्टार रेटिंग निवडा.", "Please choose a star rating.") : t("कृपया सर्व माहिती भरा.", "Please fill in all fields."));
      return;
    }
    send.mutate(parsed.data, {
      onError: () => toast.error(t("अभिप्राय पाठवता आला नाही. इंटरनेट तपासा.", "Could not send your review. Check your internet.")),
    });
  };

  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-3 rounded-2xl border bg-background p-3">
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">{t("नाव", "Name")}</span>
        <input className="field" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">{t("गाव / शहर", "Village / City")}</span>
        <input className="field" value={place} maxLength={80} onChange={(e) => setPlace(e.target.value)} />
      </label>
      <div className="grid gap-1.5">
        <span className="text-sm font-semibold">{t("स्टार रेटिंग", "Star rating")}</span>
        <StarPicker value={rating} onChange={setRating} label={t("स्टार रेटिंग", "Star rating")} />
      </div>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">{t("अभिप्राय", "Comment")}</span>
        <textarea className="field min-h-24 py-2.5" value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} />
      </label>
      <Button type="submit" disabled={send.isPending}>
        {send.isPending ? t("पाठवत आहे…", "Sending…") : t("अभिप्राय पाठवा", "Submit review")}
      </Button>
    </form>
  );
}

export function ReviewsSection() {
  const t = useT();
  const [writing, setWriting] = useState(false);
  const [thanked, setThanked] = useState(false);
  const q = useQuery({ queryKey: reviewKeys.approved, queryFn: fetchApprovedReviews, staleTime: 60_000, retry: 1 });
  const reviews = q.data ?? [];
  const avg = averageRating(reviews);

  return (
    <Panel>
      <SectionHeader
        title={t("ग्राहकांचे अभिप्राय", "Customer Reviews")}
        sub={t("आमच्या ग्राहकांचे अनुभव", "What our customers say")}
        right={
          reviews.length > 0 ? (
            <span className="flex items-center gap-1.5">
              <Stars value={avg} size="size-3.5" />
              <span className="font-display font-bold text-foreground">{avg}</span>
            </span>
          ) : null
        }
      />

      {q.isLoading ? (
        <p className="text-sm text-muted-foreground">{t("लोड होत आहे…", "Loading…")}</p>
      ) : q.isError ? (
        <EmptyNote>{t("अभिप्राय पाहण्यासाठी इंटरनेट लागेल.", "Reviews need an internet connection.")}</EmptyNote>
      ) : reviews.length === 0 ? (
        <EmptyNote>{t("अजून अभिप्राय नाही. पहिला अभिप्राय तुम्ही द्या!", "No reviews yet. Be the first to write one!")}</EmptyNote>
      ) : (
        <ul className="grid gap-3">
          {reviews.slice(0, 6).map((r) => (
            <li key={r.id} className="rounded-2xl border bg-background p-3">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
                  <MessageSquareQuote className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{r.name}</span>
                    <Stars value={r.rating} size="size-3.5" />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.place} · {formatDate(r.created_at.slice(0, 10))}
                  </div>
                  <p className="mt-1.5 whitespace-pre-line break-words text-sm text-foreground">{r.comment}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {thanked ? (
        <div role="status" className="mt-3 flex gap-3 rounded-2xl bg-tint-green p-3 text-sm text-tint-green-ink">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <span>
            {t(
              "धन्यवाद! तुमचा अभिप्राय तपासणीनंतर प्रसिद्ध केला जाईल.",
              "Thank you! Your review will be published after approval.",
            )}
          </span>
        </div>
      ) : writing ? (
        <ReviewForm
          onDone={() => {
            setWriting(false);
            setThanked(true);
          }}
        />
      ) : (
        <Button variant="outline" className="mt-3 w-full" onClick={() => setWriting(true)}>
          <PenLine />
          {t("अभिप्राय लिहा", "Write a review")}
        </Button>
      )}
    </Panel>
  );
}
