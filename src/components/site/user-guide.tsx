import { BookOpen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const STEPS = [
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
];

export function UserGuide({
  className,
  label = "वापरकर्ता मार्गदर्शिका",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <Dialog>
      <DialogTrigger
        className={className ?? "inline-flex items-center gap-1 font-semibold text-primary"}
      >
        <BookOpen className="size-4" />
        {label}
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>वापरकर्ता मार्गदर्शिका</DialogTitle>
        </DialogHeader>
        <ol className="grid gap-3">
          {STEPS.map((s) => (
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
