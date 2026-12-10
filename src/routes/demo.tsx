import { createFileRoute } from "@tanstack/react-router";
import { InteractiveCoach } from "@/components/farm/interactive-coach";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "मोफत सराव डेमो | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "लॉगिनआधी स्वतः वापरून पाहा: बॅच, अंडी, खाद्य आणि विक्रीच्या नमुना नोंदींसह मोफत सराव डेमो.",
      },
      { property: "og:title", content: "मोफत सराव डेमो | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "लॉगिनआधी स्वतः वापरून पाहा: बॅच, अंडी, खाद्य आणि विक्रीच्या नमुना नोंदींसह मोफत सराव डेमो.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: DemoCoachPage,
});

function DemoCoachPage() {
  return <InteractiveCoach />;
}
