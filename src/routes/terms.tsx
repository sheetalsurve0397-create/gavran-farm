import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { useLang } from "@/lib/i18n";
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
  const lang = useLang();

  return (
    <div className="grid gap-4" data-no-translate>
      <PageTitle
        title={
          lang === "en"
            ? "Terms & Conditions"
            : lang === "hi"
              ? "नियम और शर्तें"
              : "अटी आणि शर्ती"
        }
        sub={
          lang === "en"
            ? "GavRan Farm · Terms of Use"
            : lang === "hi"
              ? "GavRan Farm · उपयोग के नियम"
              : "GavRan Farm · वापराचे नियम"
        }
      />
      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        {lang === "en" ? (
          <>
            <p>
              GavRan Farm Smart Tracker is a digital tool built to help manage daily records and
              accounts for poultry farms.
            </p>
            <p>
              When you purchase a PRO plan, all features are unlocked for the selected duration
              (Monthly: 30 days or Annual: 365 days). For security, a plan stays active on one
              mobile device at a time and can be switched up to 2 times per day.
            </p>
            <p>
              Vaccination and health information provided in the app is for guidance only; please
              consult a qualified veterinarian before administering any actual medication or
              treatment.
            </p>
            <p>
              For any help regarding our service, account, or plans, contact{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              or call/WhatsApp +91 9185266472.
            </p>
            <p className="text-xs text-muted-foreground">
              Address: At Post Wadikotawade, Tal. Patan, Dist. Satara, Maharashtra.
            </p>
          </>
        ) : lang === "hi" ? (
          <>
            <p>
              GavRan Farm Smart Tracker पोल्ट्री फार्म का दैनिक हिसाब और रिकॉर्ड रखने के लिए बनाया
              गया एक डिजिटल साधन है।
            </p>
            <p>
              PRO प्लान लेने पर चुनी गई अवधि (मासिक 30 दिन या वार्षिक 365 दिन) के लिए सभी सुविधाएँ
              अनलॉक हो जाती हैं। सुरक्षा के लिए एक समय में एक ही मोबाइल पर प्लान सक्रिय रहता है और
              दिन में अधिकतम 2 बार मोबाइल बदला जा सकता है।
            </p>
            <p>
              ऐप में दी गई टीकाकरण या स्वास्थ्य संबंधी जानकारी केवल मार्गदर्शन के लिए है; वास्तविक
              दवा या उपचार से पहले पशु चिकित्सक (वेटनरी डॉक्टर) से सलाह लेना आवश्यक है।
            </p>
            <p>
              सेवा, खाते या प्लान से जुड़ी किसी भी मदद के लिए{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              या +91 9185266472 पर संपर्क करें।
            </p>
            <p className="text-xs text-muted-foreground">
              पता: मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा, महाराष्ट्र।
            </p>
          </>
        ) : (
          <>
            <p>
              GavRan Farm Smart Tracker हे पोल्ट्री फार्मचा दैनंदिन हिशोब आणि नोंदी ठेवण्यासाठी
              बनवलेले डिजिटल साधन आहे.
            </p>
            <p>
              PRO प्लॅन घेतल्यावर निवडलेल्या कालावधीपुरत्या (मासिक 30 दिवस किंवा वार्षिक 365 दिवस)
              सर्व सुविधा अनलॉक होतात. सुरक्षेसाठी एका वेळी एकाच मोबाईलवर प्लॅन सुरू राहील आणि
              दिवसातून जास्तीत जास्त 2 वेळा मोबाईल बदलता येईल.
            </p>
            <p>
              ॲपमध्ये दिलेली लसीकरण किंवा आरोग्यविषयक माहिती ही केवळ मार्गदर्शनासाठी आहे; प्रत्यक्ष
              औषधोपचारापूर्वी पशुवैद्यकीय डॉक्टरांचा सल्ला घेणे आवश्यक आहे.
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
          </>
        )}
      </Panel>
    </div>
  );
}
