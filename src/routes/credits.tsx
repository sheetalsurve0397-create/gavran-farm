import { createFileRoute } from "@tanstack/react-router";
import { HandCoins, Lock, ShoppingCart, UserPlus } from "lucide-react";
import { CustomerLedgerSection } from "@/components/farm/customer-ledger-section";
import { useForms } from "@/components/farm/forms-context";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { PageTitle } from "@/components/farm/ui-bits";
import { pendingCredit } from "@/lib/farm/calc";
import { fmtRupee } from "@/lib/farm/format";
import { useFarm } from "@/lib/farm/store";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/credits")({
  head: () =>
    buildPageHead({
      title: "ग्राहक उधारी खातेवही | Customer Credit Ledger · GavRan Farm",
      description:
        "ग्राहकांकडून येणे बाकी उधारी, बिल आणि जमा रकमेचा हिशोब व WhatsApp बिल. Manage customer credit, receivables & WhatsApp billing.",
      path: "/credits",
    }),
  component: CreditsPage,
});

function CreditsPage() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();

  return (
    <div className="grid gap-5">
      <PageTitle title="ग्राहक उधारी" sub="ग्राहकांकडून येणे बाकी रक्कम आणि खातेवही" />
      {!unlocked ? <ProViewOnlyBanner feature="credits" /> : null}

      <section className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-card">
        <div className="corner-blob bg-primary-foreground/10" />
        <p className="relative text-sm text-primary-foreground/80">एकूण येणे बाकी</p>
        <p className="relative mt-1 font-display text-4xl font-bold tabular-nums">
          {fmtRupee(pendingCredit(d))}
        </p>
        <p className="relative mt-1 text-xs text-primary-foreground/70">
          {d.customers.length} ग्राहक
        </p>
        <div className="relative mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => open("sale")}
            className="flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            <ShoppingCart className="size-5" />
            विक्री
          </button>
          <button
            type="button"
            onClick={() => {
              if (!unlocked) {
                openUpgradePrompt("credits");
                return;
              }
              open("payment");
            }}
            className="relative flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            {!unlocked ? <Lock className="absolute right-2 top-2 size-3 text-gold" /> : null}
            <HandCoins className="size-5" />
            जमा
          </button>
          <button
            type="button"
            onClick={() => {
              if (!unlocked) {
                openUpgradePrompt("credits");
                return;
              }
              open("customer");
            }}
            className="relative flex flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 py-2.5 text-xs font-semibold"
          >
            {!unlocked ? <Lock className="absolute right-2 top-2 size-3 text-gold" /> : null}
            <UserPlus className="size-5" />
            ग्राहक
          </button>
        </div>
      </section>

      <CustomerLedgerSection />
    </div>
  );
}
