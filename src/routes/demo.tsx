import { createFileRoute } from "@tanstack/react-router";
import { InteractiveCoach } from "@/components/farm/interactive-coach";
import { useTranslationReady } from "@/lib/i18n";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/demo")({
  head: () =>
    buildPageHead({
      title: "मोफत सराव डेमो | Free Interactive Demo · GavRan Farm",
      description:
        "खरेदीआधी स्वतः वापरून पाहा: बॅच, अंडी, खाद्य आणि विक्रीच्या नमुना नोंदींसह मोफत सराव डेमो. Try GavRan Farm Smart Tracker free with sample data.",
      path: "/demo",
    }),
  component: DemoCoachPage,
});

function DemoCoachPage() {
  useTranslationReady();
  return <InteractiveCoach />;
}
