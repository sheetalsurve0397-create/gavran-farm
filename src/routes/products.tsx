import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Egg, Feather, MessageCircle, ShieldCheck, Sprout } from "lucide-react";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { ReviewsSection } from "@/components/site/reviews-section";
import { Button } from "@/components/ui/button";
import { buildPageHead } from "@/lib/seo";

const TITLE = "पिल्ली व उत्पादने | Chicks & Poultry Products · GavRan Farm";
const DESCRIPTION =
  "गावरान, सोनाली, सातपुडा, कावेरी व कडकनाथ पिल्ली, ताजी गावरान अंडी आणि नैसर्गिक फार्म उत्पादने. Buy healthy desi chicks & farm fresh eggs from GavRan Farm, Patan, Satara.";

export const Route = createFileRoute("/products")({
  head: () =>
    buildPageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/products",
      keywords:
        "गावरान पिल्ली, सोनाली पिल्ली, सातपुडा कोंबडी, कावेरी, कडकनाथ, गावरान अंडी, GavRan chicks, desi poultry Patan Satara",
    }),
  component: ProductsPage,
});

const WHATSAPP_ORDER_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%AA%E0%A4%BF%E0%A4%B2%E0%A5%8D%E0%A4%B2%E0%A5%80%20%E0%A4%B5%20%E0%A4%89%E0%A4%A4%E0%A5%8D%E0%A4%AA%E0%A4%BE%E0%A4%A6%E0%A4%A8%E0%A4%BE%E0%A4%82%E0%A4%B8%E0%A4%BE%E0%A4%A0%E0%A5%80%20%E0%A4%AE%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%80%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87";

const PRODUCTS = [
  {
    name: "शुद्ध गावरान पिल्ली",
    en: "Pure Gavran Chicks",
    desc: "रोगप्रतिकारक शक्ती असलेली निरोगी गावरान पिल्ली. मुक्त संचार (free-range) व घरगुती शेतीसाठी उत्तम.",
    points: ["एक दिवसाची व मोठी पिल्ली", "प्राथमिक लसीकरण मार्गदर्शन", "हंगामाप्रमाणे उपलब्धता"],
  },
  {
    name: "सोनाली / सातपुडा / कावेरी",
    en: "Sonali, Satpuda & Kaveri Breeds",
    desc: "चांगली अंडी व वजन वाढ देणाऱ्या लोकप्रिय गावरान सुधारित जाती.",
    points: ["व्यावसायिक बॅचसाठी योग्य", "अंडी व मांस दोन्हीसाठी फायदेशीर", "योग्य खाद्य नियोजन सल्ला"],
  },
  {
    name: "कडकनाथ पिल्ली व पक्षी",
    en: "Kadaknath Chicks & Birds",
    desc: "जास्त मागणी असलेली व पौष्टिक मांस-अंडी देणारी कडकनाथ जात.",
    points: ["खात्रीशीर निरोगी लॉट", "बुकिंगनुसार पुरवठा", "संगोपनासाठी मराठी गाईड उपलब्ध"],
  },
  {
    name: "ताजी गावरान अंडी",
    en: "Farm Fresh Gavran Eggs",
    desc: "नैसर्गिक आहार व मुक्त संचार वातावरणातील ताजी व पौष्टिक गावरान अंडी.",
    points: ["दररोजची ताजी संकलने", "घरगुती व घाऊक ऑर्डर", "उबवणीसाठी (Hatching) अंडी चौकशी"],
  },
] as const;

function ProductsPage() {
  return (
    <div className="grid gap-4">
      <PageTitle
        title="पिल्ली व उत्पादने"
        sub="GavRan Farm Chicks & Products · निरोगी पिल्ली, ताजी गावरान अंडी आणि विश्वासार्ह मार्गदर्शन"
      />

      <Panel className="overflow-hidden p-0">
        <div className="relative h-44 w-full sm:h-56">
          <img
            src={hensBannerImg}
            alt="GavRan Farm मुक्त संचार गावरान कोंबड्या व पिल्ली"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-pine/90 via-pine/40 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 text-pine-foreground">
            <div>
              <p className="font-brand text-xl font-extrabold sm:text-2xl">
                शुद्ध गावरान गुणवत्ता
              </p>
              <p className="text-xs text-pine-foreground/90 sm:text-sm">
                मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा
              </p>
            </div>
            <Button asChild variant="gold" size="sm">
              <a href={WHATSAPP_ORDER_URL} target="_blank" rel="noreferrer">
                <MessageCircle className="size-4" />
                WhatsApp वर ऑर्डर / चौकशी
              </a>
            </Button>
          </div>
        </div>
      </Panel>

      <section aria-labelledby="products-list-heading" className="grid gap-3 md:grid-cols-2">
        <h2 id="products-list-heading" className="sr-only">
          पिल्ली व फार्म उत्पादने यादी
        </h2>
        {PRODUCTS.map((item) => (
          <Panel key={item.name} className="grid gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-primary">{item.name}</h3>
                <p data-no-translate className="text-xs font-medium text-muted-foreground">
                  {item.en}
                </p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
                {item.en.includes("Eggs") ? (
                  <Egg className="size-5" />
                ) : (
                  <Feather className="size-5" />
                )}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-foreground">{item.desc}</p>
            <ul className="grid gap-1.5 text-xs text-muted-foreground">
              {item.points.map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </section>

      <Panel>
        <SectionHeader
          title="आमची वैशिष्ट्ये"
          sub="Quality chicks, honest guidance & digital farm support"
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-2xl border bg-background p-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">निरोगी व निवडक लॉट</p>
              <p className="text-xs text-muted-foreground">योग्य निगा व स्वच्छ फार्म व्यवस्थापनातून पुरवठा.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border bg-background p-3">
            <Sprout className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">मराठी मार्गदर्शन</p>
              <p className="text-xs text-muted-foreground">खाद्य, हर्बल काळजी आणि लसीकरण वेळापत्रक सहाय्य.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border bg-background p-3">
            <MessageCircle className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">थेट WhatsApp मदत</p>
              <p className="text-xs text-muted-foreground">दर, तारीख आणि उपलब्धतेसाठी +91 9185266472.</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild>
            <a href={WHATSAPP_ORDER_URL} target="_blank" rel="noreferrer">
              <MessageCircle className="size-4" />
              दर व बुकिंग चौकशी
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to="/ebook">
              ई-बुक (₹99) पहा
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/app">
              स्मार्ट ट्रॅकर ॲप
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Panel>

      <ReviewsSection />
    </div>
  );
}
