import { createFileRoute } from "@tanstack/react-router";
import { Batches } from "@/components/farm/batches";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { PageTitle } from "@/components/farm/ui-bits";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/batches")({
  head: () =>
    buildPageHead({
      title: "बॅच व्यवस्थापन | Poultry Batch Management · GavRan Farm",
      description:
        "पोल्ट्री बॅच व्यवस्थापन, पक्ष्यांची संख्या, वय, वजन, मृत्यूदर आणि लसीकरण वेळापत्रक. Track desi poultry batches, growth, mortality & vaccines.",
      path: "/batches",
    }),
  component: BatchesPage,
});

function BatchesPage() {
  const { unlocked } = useUpgradePrompt();
  return (
    <div className="grid gap-5">
      <PageTitle title="बॅचेस" sub="प्रत्येक बॅचचे पक्षी, वय, वजन आणि लसीकरण" />
      {!unlocked ? <ProViewOnlyBanner feature="batches" /> : null}
      <Batches />
    </div>
  );
}
