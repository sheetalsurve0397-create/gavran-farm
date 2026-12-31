import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { useLang } from "@/lib/i18n";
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
  const lang = useLang();

  return (
    <div className="grid gap-4" data-no-translate>
      <PageTitle
        title={
          lang === "en"
            ? "Refund & Cancellation Policy"
            : lang === "hi"
              ? "धनवापसी और रद्दीकरण नीति"
              : "परतावा आणि रद्दीकरण धोरण"
        }
        sub="GavRan Farm · Refund Policy"
      />
      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        {lang === "en" ? (
          <>
            <p>
              GavRan Farm PRO plans (₹99/month or ₹799/year) and the Marathi E-Book (₹99) are
              digital services. Once payment succeeds and access is activated, fees are generally
              non-refundable.
            </p>
            <p>
              Before purchasing, you can try the free guided demo to explore all app features and
              preview the e-book.
            </p>
            <p>
              However, if you were accidentally charged twice or your plan was not activated within
              24 hours of payment, please contact us with your 10-digit mobile number and payment
              screenshot. After verification, we will process a refund or activate your plan within
              5 to 7 business days.
            </p>
            <p>
              Contact:{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              · WhatsApp: +91 9185266472
            </p>
          </>
        ) : lang === "hi" ? (
          <>
            <p>
              GavRan Farm PRO प्लान (₹99/महीना या ₹799/वर्ष) और मराठी ई-बुक (₹99) डिजिटल सेवाएँ हैं।
              भुगतान सफल होने और सेवा सक्रिय हो जाने के बाद सामान्यतः राशि वापस (refund) नहीं की जाती
              है।
            </p>
            <p>
              खरीदने से पहले आप मुफ़्त डेमो का उपयोग करके ऐप की सभी सुविधाएँ देख सकते हैं और ई-बुक
              की झलक पढ़ सकते हैं।
            </p>
            <p>
              हालाँकि, यदि गलती से दो बार पैसे कट गए हों या भुगतान के 24 घंटे बाद भी प्लान सक्रिय न
              हुआ हो, तो अपने 10-अंकों के मोबाइल नंबर और भुगतान के स्क्रीनशॉट के साथ हमसे संपर्क
              करें — जाँच के बाद 5 से 7 कार्यदिवसों में उचित धनवापसी या प्लान सक्रिय कर दिया जाएगा।
            </p>
            <p>
              संपर्क:{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              · WhatsApp: +91 9185266472
            </p>
          </>
        ) : (
          <>
            <p>
              GavRan Farm PRO प्लॅन (₹99/महिना किंवा ₹799/वर्ष) आणि मराठी ई-बुक (₹99) या डिजिटल सेवा
              आहेत. पेमेंट यशस्वी होऊन सेवा सुरू झाल्यावर सर्वसाधारणपणे रक्कम परत (refund) केली जात
              नाही.
            </p>
            <p>
              खरेदी करण्यापूर्वी तुम्ही मोफत सराव डेमो वापरून ॲपच्या सर्व सुविधा पाहू शकता आणि
              ई-बुकची झलक वाचू शकता.
            </p>
            <p>
              मात्र चुकून दोनदा पैसे कापले गेले किंवा पेमेंट होऊनही 24 तासांत प्लॅन सुरू झाला नाही,
              तर तुमचा 10-अंकी मोबाईल नंबर आणि पेमेंटच्या स्क्रीनशॉटसह आम्हाला संपर्क करा — तपासणी
              करून 5 ते 7 कामकाजाच्या दिवसांत योग्य परतावा किंवा प्लॅन सुरू करून दिला जाईल.
            </p>
            <p>
              संपर्क:{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              · WhatsApp: +91 9185266472
            </p>
          </>
        )}
      </Panel>
    </div>
  );
}
