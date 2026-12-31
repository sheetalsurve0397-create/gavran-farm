import { BookOpen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLang, type Lang } from "@/lib/i18n";

const STEPS_BY_LANG: Record<Lang, ReadonlyArray<{ t: string; d: string }>> = {
  mr: [
    {
      t: "1. बॅच जोडा",
      d: "‘अधिक’ मध्ये ‘+ नवीन बॅच’ दाबा. बॅचचे नाव, पक्ष्यांची संख्या आणि आणल्याची तारीख भरा. लसीकरणाचे वेळापत्रक आपोआप तयार होते.",
    },
    {
      t: "2. रोजची अंडी व खाद्य नोंद",
      d: "मुख्य पानावर ‘अंडी / खाद्य’ दाबा. आजची अंडी, फुटलेली अंडी आणि वापरलेले खाद्य (किलो किंवा ग्रॅम) भरा आणि जतन करा.",
    },
    {
      t: "3. लसीकरण आठवण",
      d: "बॅच कार्डमधील ‘लसीकरण’ दाबा. तारीख बदलण्यासाठी ‘बदला’ आणि लस दिल्यावर ‘पूर्ण’ दाबा. जवळ आलेल्या लसी मुख्य पानावर दिसतात.",
    },
    {
      t: "4. येणे बाकी (उधारी)",
      d: "विक्री नोंदवताना ग्राहक निवडा आणि मिळालेली रक्कम भरा. उरलेली रक्कम ‘हिशोब’ मध्ये दिसते; पैसे मिळाल्यावर ‘रक्कम जमा करा’ दाबा.",
    },
  ],
  hi: [
    {
      t: "1. बैच जोड़ें",
      d: "‘अधिक’ में ‘+ नया बैच’ दबाएँ। बैच का नाम, पक्षियों की संख्या और लाने की तारीख भरें। टीकाकरण की अनुसूची अपने आप बन जाती है।",
    },
    {
      t: "2. रोज़ के अंडे और चारा प्रविष्टि",
      d: "मुख्य पृष्ठ पर ‘अंडे / चारा’ दबाएँ। आज के अंडे, टूटे अंडे और उपयोग किया गया चारा (किलो या ग्राम) भरकर सहेजें।",
    },
    {
      t: "3. टीकाकरण रिमाइंडर",
      d: "बैच कार्ड में ‘टीकाकरण’ दबाएँ। तारीख बदलने के लिए ‘बदलें’ और टीका लगने के बाद ‘पूर्ण’ दबाएँ। आने वाले टीके मुख्य पृष्ठ पर दिखते हैं।",
    },
    {
      t: "4. बकाया राशि (उधारी)",
      d: "बिक्री दर्ज करते समय ग्राहक चुनें और मिली हुई राशि भरें। बाकी राशि ‘हिसाब’ में दिखती है; पैसे मिलने पर ‘रकम जमा करें’ दबाएँ।",
    },
  ],
  en: [
    {
      t: "1. Add a Batch",
      d: "In 'More', tap '+ New Batch'. Enter the batch name, bird count, and arrival date. The vaccination schedule is generated automatically.",
    },
    {
      t: "2. Daily Eggs & Feed Entry",
      d: "On the home page, tap 'Eggs / Feed'. Enter today's eggs, broken eggs, and feed used (kg or grams), then save.",
    },
    {
      t: "3. Vaccination Reminders",
      d: "Tap 'Vaccination' inside a batch card. Use 'Change' to reschedule and 'Done' once given. Upcoming vaccines appear on the home screen.",
    },
    {
      t: "4. Pending Credit (Udhar)",
      d: "Select a customer when recording a sale and enter the amount received. The balance appears in 'Accounts'; tap 'Record Payment' when paid.",
    },
  ],
};

function translateGuideLabel(label: string | undefined, lang: Lang): string {
  if (label && label !== "वापरकर्ता मार्गदर्शिका") {
    if (label === "वापरण्याची मार्गदर्शिका ↗") {
      return lang === "en"
        ? "Usage Guide ↗"
        : lang === "hi"
          ? "उपयोग मार्गदर्शिका ↗"
          : label;
    }
    return label;
  }
  return lang === "en"
    ? "User Guide"
    : lang === "hi"
      ? "उपयोगकर्ता गाइड"
      : "वापरकर्ता मार्गदर्शिका";
}

export function UserGuide({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  const lang = useLang();
  const title = translateGuideLabel(undefined, lang);
  const triggerText = translateGuideLabel(label, lang);
  const steps = STEPS_BY_LANG[lang];

  return (
    <Dialog>
      <DialogTrigger
        data-no-translate
        className={className ?? "inline-flex items-center gap-1 font-semibold text-primary"}
      >
        <BookOpen className="size-4" />
        {triggerText}
      </DialogTrigger>
      <DialogContent data-no-translate className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <ol className="grid gap-3">
          {steps.map((s) => (
            <li key={s.t} className="rounded-2xl border border-card-line p-3">
              <div className="font-bold text-primary">{s.t}</div>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
