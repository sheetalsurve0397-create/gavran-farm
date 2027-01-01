import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { AdminEbookButton } from "@/components/farm/admin-ebook-button";
import { CustomerEbookButton } from "@/components/farm/customer-ebook-button";
import { useMobileCheckout } from "@/components/farm/mobile-checkout-dialog";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { FREE_EBOOK_BUTTON_LABEL, PURCHASES } from "@/lib/plans";
import { hasEbookAccess, useIsAdmin, useProStatus } from "@/lib/pro";
import { buildPageHead } from "@/lib/seo";

const TITLE = "ई-बुक (₹99) | मराठी गावरान कुक्कुटपालन गाईड · GavRan Farm E-Book";
const DESCRIPTION =
  "मराठीत गावरान कुक्कुटपालनाचे संपूर्ण मार्गदर्शन ई-बुक फक्त ₹99 मध्ये: शेड, जाती निवड, खाद्य, हर्बल काळजी, लसीकरण व विक्री. वार्षिक PRO (₹799) सोबत मोफत!";

export const Route = createFileRoute("/ebook")({
  head: () =>
    buildPageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/ebook",
      keywords:
        "कुक्कुटपालन ई-बुक मराठी, गावरान कोंबडी पालन माहिती पुस्तक, GavRan Farm e-book, poultry farming guide Marathi PDF",
    }),
  component: EbookPage,
});

const CHAPTERS = [
  "गावरान कुक्कुटपालनाची सुरुवात व योग्य शेड नियोजन",
  "शुद्ध गावरान, सोनाली व कावेरी जातींची निवड",
  "पिल्लांची पहिली 21 दिवसांची काळजी व ब्रूडिंग व्यवस्थापन",
  "खर्च कमी करणारे खाद्य नियोजन व नैसर्गिक आहार",
  "हर्बल काळजी, आजारांपासून बचाव व लसीकरण वेळापत्रक",
  "अंडी व पक्षी विक्री, दर ठरवणे व नफा वाढवण्याचे उपाय",
] as const;

function EbookPage() {
  const { openCheckout } = useMobileCheckout();
  const pro = useProStatus();
  const isAdmin = useIsAdmin();
  const canReadEbook = hasEbookAccess(pro);

  return (
    <div className="grid gap-4">
      <PageTitle
        title="ई-बुक (₹99)"
        sub="GavRan Farm मराठी गावरान कुक्कुटपालन संपूर्ण मार्गदर्शक ई-बुक"
      />

      <Panel className="border-pine bg-pine text-pine-foreground">
        <div className="grid gap-4 md:flex md:items-center md:justify-between">
          <div className="grid gap-2">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold text-gold-foreground">
              <BookOpen className="size-3.5" />
              <span>मराठी डिजिटल ई-बुक</span>
            </div>
            <h2 className="font-brand text-2xl font-extrabold sm:text-3xl">
              गावरान कुक्कुटपालन गाईड — फक्त ₹{PURCHASES.ebook.price}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-pine-foreground/85">
              नवीन आणि अनुभवी पोल्ट्री फार्म मालकांसाठी सोप्या मराठीत लिहिलेले व्यावहारिक मार्गदर्शक. मोबाईलवर कधीही वाचा — एकदा घेतल्यावर कायम उपलब्ध.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col">
            {isAdmin ? (
              <AdminEbookButton label={FREE_EBOOK_BUTTON_LABEL} />
            ) : canReadEbook ? (
              <CustomerEbookButton
                label={FREE_EBOOK_BUTTON_LABEL}
                mobileNumber={pro.mobileNumber}
              />
            ) : (
              <Button type="button" variant="gold" onClick={() => openCheckout("ebook")}>
                ई-बुक खरेदी करा (₹{PURCHASES.ebook.price})
              </Button>
            )}
            <Button
              asChild
              variant="outline"
              className="border-white/30 bg-white/10 text-pine-foreground hover:bg-white/20 hover:text-pine-foreground"
            >
              <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noreferrer">
                ई-बुक झलक
                <ExternalLink className="size-4" />
              </a>
            </Button>
          </div>
        </div>
      </Panel>

      <Panel>
        <SectionHeader
          title="ई-बुकमध्ये काय शिकायला मिळेल?"
          sub="Practical Marathi chapters for profitable poultry farming"
        />
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {CHAPTERS.map((chapter) => (
            <li
              key={chapter}
              className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{chapter}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="border-gold/60 bg-tint-amber/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="grid gap-1">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
              <Crown className="size-5 text-gold-foreground" />
              <span>वार्षिक PRO प्लॅनसोबत ई-बुक मोफत!</span>
            </div>
            <p className="text-sm text-muted-foreground">
              ₹{PURCHASES.yearly.price}/वर्ष वार्षिक PRO घेतल्यास स्मार्ट ट्रॅकरच्या सर्व PRO सुविधांसोबत हे ₹{PURCHASES.ebook.price} चे मराठी ई-बुक पूर्णपणे मोफत मिळते.
            </p>
          </div>
          <Button asChild variant="gold">
            <Link to="/plans">
              PRO प्लॅन्स पहा
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Panel>

      <Panel>
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <Smartphone className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">त्वरित डिजिटल प्रवेश</p>
              <p className="text-xs text-muted-foreground">पेमेंटनंतर लगेच मोबाईलवर उघडून वाचा.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">सुरक्षित पेमेंट</p>
              <p className="text-xs text-muted-foreground">UPI, कार्ड व नेटबँकिंगने सुरक्षित Razorpay पेमेंट.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">मदत हवी असल्यास</p>
              <p className="text-xs text-muted-foreground">WhatsApp +91 9185266472 वर संपर्क साधा.</p>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
