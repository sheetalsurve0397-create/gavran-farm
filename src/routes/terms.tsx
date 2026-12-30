import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    buildPageHead({
      title: "अटी आणि शर्ती | Terms & Conditions · GavRan Farm",
      description:
        "GavRan Farm Smart Tracker व PRO प्लॅन वापराच्या अटी आणि शर्ती. Terms of use for GavRan Farm website and tracker app.",
      path: "/terms",
      twitterCard: "summary",
    }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="grid gap-4">
      <PageTitle title="अटी आणि शर्ती" sub="GavRan Farm · वापराचे नियम" />
      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        <p>
          GavRan Farm Smart Tracker हे पोल्ट्री फार्मचा दैनंदिन हिशोब आणि नोंदी ठेवण्यासाठी बनवलेले डिजिटल साधन आहे.
        </p>
        <p>
          PRO प्लॅन घेतल्यावर निवडलेल्या कालावधीपुरत्या (मासिक 30 दिवस किंवा वार्षिक 365 दिवस) सर्व सुविधा अनलॉक होतात. सुरक्षेसाठी एका वेळी एकाच मोबाईलवर प्लॅन सुरू राहील आणि दिवसातून जास्तीत जास्त 2 वेळा मोबाईल बदलता येईल.
        </p>
        <p>
          ॲपमध्ये दिलेली लसीकरण किंवा आरोग्यविषयक माहिती ही केवळ मार्गदर्शनासाठी आहे; प्रत्यक्ष औषधोपचारापूर्वी पशुवैद्यकीय डॉक्टरांचा सल्ला घेणे आवश्यक आहे.
        </p>
        <p>
          सेवा, खाते किंवा प्लॅनबाबत कोणतीही मदत हवी असल्यास{" "}
          <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
            support@gavranfarm.in
          </a>{" "}
          किंवा +91 9185266472 वर संपर्क साधा.
        </p>
        <p className="text-xs text-muted-foreground">
          पत्ता: मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा, महाराष्ट्र.
        </p>
      </Panel>
    </div>
  );
}
