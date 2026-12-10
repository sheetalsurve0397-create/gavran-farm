import { createFileRoute } from "@tanstack/react-router";
import { Batches } from "@/components/farm/batches";
import { PageTitle } from "@/components/farm/ui-bits";

export const Route = createFileRoute("/batches")({
  head: () => ({
    meta: [
      { title: "बॅचेस | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "पोल्ट्री बॅच व्यवस्थापन, पक्ष्यांची संख्या, वय, वजन आणि लसीकरण वेळापत्रक.",
      },
      { property: "og:title", content: "बॅचेस | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "पोल्ट्री बॅच व्यवस्थापन, पक्ष्यांची संख्या, वय, वजन आणि लसीकरण वेळापत्रक.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BatchesPage,
});

function BatchesPage() {
  return (
    <div className="grid gap-5">
      <PageTitle title="बॅचेस" sub="प्रत्येक बॅचचे पक्षी, वय, वजन आणि लसीकरण" />
      <Batches />
    </div>
  );
}
