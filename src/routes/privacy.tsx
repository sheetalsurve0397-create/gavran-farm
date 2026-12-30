import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    buildPageHead({
      title: "गोपनीयता धोरण | Privacy Policy · GavRan Farm",
      description:
        "GavRan Farm Smart Tracker गोपनीयता धोरण व डेटा सुरक्षा माहिती. Privacy policy, mobile data storage & payment security.",
      path: "/privacy",
      twitterCard: "summary",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="grid gap-4">
      <PageTitle title="गोपनीयता धोरण" sub="GavRan Farm · डेटा सुरक्षा" />
      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        <p>
          GavRan Farm वापरताना तुम्ही नोंदवलेली फार्म माहिती (पक्षी, अंडी, खाद्य, खर्च, विक्री, ग्राहक व कामगार नोंदी) प्रामुख्याने तुमच्याच फोनमध्ये सुरक्षित साठवली जाते.
        </p>
        <p>
          तुमचा फार्म डेटा सुरक्षित ठेवण्यासाठी आणि फोन बदलल्यास आपोआप परत मिळवण्यासाठी तो Supabase क्लाउड डेटाबेसमध्ये फक्त तुमच्याच 10-अंकी मोबाईल नंबर आणि सक्रिय डिव्हाइसशी जोडून जतन केला जातो.
        </p>
        <p>
          ऑनलाइन पेमेंटसाठी Razorpay वापरले जाते. तुमचे कार्ड, UPI किंवा बँक तपशील आम्ही साठवत नाही; फक्त प्लॅन सुरू करण्यासाठी मोबाईल नंबर आणि प्लॅनची मुदत नोंदवली जाते.
        </p>
        <p>
          आम्ही तुमची माहिती कोणत्याही इतर कंपनीला विकत नाही किंवा शेअर करत नाही. तुमचा डेटा काढायचा असल्यास किंवा काही शंका असल्यास{" "}
          <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
            support@gavranfarm.in
          </a>{" "}
          किंवा WhatsApp (+91 9185266472) वर संपर्क साधा.
        </p>
      </Panel>
    </div>
  );
}
