import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Panel } from "@/components/farm/ui-bits";
import { useLang } from "@/lib/i18n";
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
  const lang = useLang();

  return (
    <div className="grid gap-4" data-no-translate>
      <PageTitle
        title={
          lang === "en"
            ? "Privacy Policy"
            : lang === "hi"
              ? "गोपनीयता नीति"
              : "गोपनीयता धोरण"
        }
        sub={
          lang === "en"
            ? "GavRan Farm · Data Security"
            : lang === "hi"
              ? "GavRan Farm · डेटा सुरक्षा"
              : "GavRan Farm · डेटा सुरक्षा"
        }
      />
      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        {lang === "en" ? (
          <>
            <p>
              When you use GavRan Farm, the farm records you enter (birds, eggs, feed, expenses,
              sales, customer, and worker entries) are primarily stored safely on your own phone.
            </p>
            <p>
              To protect your farm data and restore it automatically if you switch phones, it is
              backed up to the Supabase cloud database linked solely to your 10-digit mobile number
              and active device.
            </p>
            <p>
              Razorpay is used for online payments. We never store your card, UPI, or bank details;
              only your mobile number and plan validity are recorded to activate your plan.
            </p>
            <p>
              We never sell or share your information with any other company. If you would like to
              delete your data or have any questions, contact us at{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              or on WhatsApp (+91 9185266472).
            </p>
          </>
        ) : lang === "hi" ? (
          <>
            <p>
              GavRan Farm का उपयोग करते समय आपके द्वारा दर्ज की गई फार्म जानकारी (पक्षी, अंडे, चारा,
              खर्च, बिक्री, ग्राहक और कामगार प्रविष्टियाँ) मुख्य रूप से आपके अपने फ़ोन में सुरक्षित
              सहेजी जाती है।
            </p>
            <p>
              आपके फार्म डेटा को सुरक्षित रखने और फ़ोन बदलने पर अपने आप वापस पाने के लिए इसे Supabase
              क्लाउड डेटाबेस में केवल आपके 10-अंकों के मोबाइल नंबर और सक्रिय डिवाइस से जोड़कर सहेजा
              जाता है।
            </p>
            <p>
              ऑनलाइन भुगतान के लिए Razorpay का उपयोग किया जाता है। हम आपके कार्ड, UPI या बैंक विवरण
              सहेजते नहीं हैं; प्लान सक्रिय करने के लिए केवल मोबाइल नंबर और प्लान की अवधि दर्ज की
              जाती है।
            </p>
            <p>
              हम आपकी जानकारी किसी भी अन्य कंपनी को बेचते या साझा नहीं करते। यदि आप अपना डेटा हटाना
              चाहते हैं या कोई प्रश्न है, तो{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              या WhatsApp (+91 9185266472) पर संपर्क करें।
            </p>
          </>
        ) : (
          <>
            <p>
              GavRan Farm वापरताना तुम्ही नोंदवलेली फार्म माहिती (पक्षी, अंडी, खाद्य, खर्च, विक्री,
              ग्राहक व कामगार नोंदी) प्रामुख्याने तुमच्याच फोनमध्ये सुरक्षित साठवली जाते.
            </p>
            <p>
              तुमचा फार्म डेटा सुरक्षित ठेवण्यासाठी आणि फोन बदलल्यास आपोआप परत मिळवण्यासाठी तो Supabase
              क्लाउड डेटाबेसमध्ये फक्त तुमच्याच 10-अंकी मोबाईल नंबर आणि सक्रिय डिव्हाइसशी जोडून जतन
              केला जातो.
            </p>
            <p>
              ऑनलाइन पेमेंटसाठी Razorpay वापरले जाते. तुमचे कार्ड, UPI किंवा बँक तपशील आम्ही साठवत
              नाही; फक्त प्लॅन सुरू करण्यासाठी मोबाईल नंबर आणि प्लॅनची मुदत नोंदवली जाते.
            </p>
            <p>
              आम्ही तुमची माहिती कोणत्याही इतर कंपनीला विकत नाही किंवा शेअर करत नाही. तुमचा डेटा
              काढायचा असल्यास किंवा काही शंका असल्यास{" "}
              <a href="mailto:support@gavranfarm.in" className="font-semibold text-primary underline">
                support@gavranfarm.in
              </a>{" "}
              किंवा WhatsApp (+91 9185266472) वर संपर्क साधा.
            </p>
          </>
        )}
      </Panel>
    </div>
  );
}
