import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/refund")({
  head: () =>
    buildPageHead({
      title: "परतावा व रद्दीकरण धोरण | Refund Policy · GavRan Farm",
      description:
        "GavRan Farm PRO प्लॅन्स व मराठी ई-बुक (₹99) परतावा आणि रद्दीकरण धोरण. Refund & cancellation policy for digital purchases.",
      path: "/refund",
      twitterCard: "summary",
    }),
  component: RefundPage,
});

function RefundPage() {
  return (
    <div className="grid gap-4">
      <PageTitle title="परतावा आणि रद्दीकरण धोरण" sub="GavRan Farm · Refund Policy" />
      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        <p>
          GavRan Farm PRO प्लॅन (₹99/महिना किंवा ₹799/वर्ष) आणि मराठी ई-बुक (₹99) या डिजिटल सेवा आहेत. पेमेंट यशस्वी होऊन सेवा सुरू झाल्यावर सर्वसाधारणपणे रक्कम परत (refund) केली जात नाही.
        </p>
        <p>
          खरेदी करण्यापूर्वी तुम्ही मोफत सराव डेमो वापरून ॲपच्या सर्व सुविधा पाहू शकता आणि ई-बुकची झलक वाचू शकता.
        </p>
        <p>
          मात्र चुकून दोनदा पैसे कापले गेले किंवा पेमेंट होऊनही 24 तासांत प्लॅन सुरू झाला नाही, तर तुमचा 10-अंकी मोबाईल नंबर आणि पेमेंटच्या स्क्रीनशॉटसह आम्हाला संपर्क करा — तपासणी करून 5 ते 7 कामकाजाच्या दिवसांत योग्य परतावा किंवा प्लॅन सुरू करून दिला जाईल.
        </p>
        <p>
          संपर्क:{" "}
          <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
            support@gavranfarm.in
          </a>{" "}
          · WhatsApp: +91 9185266472
        </p>
      </Panel>
    </div>
  );
}
