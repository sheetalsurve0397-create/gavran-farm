import { Crown, Lock } from "lucide-react";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { Button } from "@/components/ui/button";
import { PRO_VIEW_ONLY_BANNER, type ProFeatureKey } from "@/lib/plans";

/** Clean view-only PRO banner shown on advanced ledgers, batches, and hatchery sections for Free users. */
export function ProViewOnlyBanner({ feature }: { feature?: ProFeatureKey }) {
  const { openUpgradePrompt } = useUpgradePrompt();
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/60 bg-tint-amber/40 px-4 py-3 text-sm"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-pine text-gold">
          <Lock className="size-4" />
        </span>
        <p className="font-semibold leading-snug text-foreground">{PRO_VIEW_ONLY_BANNER}</p>
      </div>
      <Button
        type="button"
        size="sm"
        variant="gold"
        className="shrink-0 font-extrabold"
        onClick={() => openUpgradePrompt(feature)}
      >
        <Crown className="size-4" />
        Upgrade to PRO
      </Button>
    </div>
  );
}
