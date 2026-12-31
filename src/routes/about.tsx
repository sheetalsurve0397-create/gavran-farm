import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Crown,
  Feather,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sprout,
} from "lucide-react";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { ReviewsSection } from "@/components/site/reviews-section";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { buildPageHead, SITELINK_NAV } from "@/lib/seo";

const TITLE = "आमच्याबद्दल | About GavRan Farm · Patan, Satara";
const DESCRIPTION =
  "GavRan Farm Team — मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा. मातीचा सुगंध, तंत्रज्ञानाची साथ. आमचा अनुभव, मिशन, पिल्ली पुरवठा व स्मार्ट ट्रॅकर ॲपबद्दल अधिक माहिती.";

export const Route = createFileRoute("/about")({
  head: () =>
    buildPageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/about",
      keywords:
        "GavRan Farm आमच्याबद्दल, About GavRan Farm, वाडीकोतावडे पाटण सातारा, gavranfarm.in contact support",
    }),
  component: AboutPage,
});

const WHATSAPP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%AC%E0%A4%A6%E0%A5%8D%E0%A4%A6%E0%A4%B2%20%E0%A4%AE%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%80%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87";

const ICON_BY_ROUTE = {
  "/products": Feather,
  "/app": Smartphone,
  "/plans": Crown,
  "/ebook": BookOpen,
  "/about": Sprout,
} as const;

function AboutPage() {
  const lang = useLang();

  return (
    <div className="grid gap-4">
      <PageTitle
        title="आमच्याबद्दल"
        sub="About GavRan Farm · मातीचा सुगंध, तंत्रज्ञानाची साथ"
      />

      <Panel className="grid gap-3 text-sm leading-relaxed text-foreground">
        <h2 className="font-brand text-xl font-extrabold text-primary">
          GavRan <span className="text-gold">Farm</span> Team — सातारा जिल्ह्यातील विश्वासार्ह उपक्रम
        </h2>
        <p>
          GavRan Farm ची सुरुवात शुद्ध गावरान कुक्कुटपालनाला आधुनिक, सोप्या आणि विश्वासार्ह तंत्रज्ञानाची जोड देण्यासाठी झाली. मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा येथून आम्ही शेतकरी बांधवांना निरोगी पिल्ली, ताजी गावरान अंडी आणि प्रत्यक्ष अनुभवावर आधारित मराठी मार्गदर्शन देतो.
        </p>
        {lang === "en" ? (
          <p data-no-translate>
            Many poultry farm owners find it difficult to track daily egg production, feed usage, vaccination schedules, customer credit, and profit-loss accounts in notebooks. To solve this need, we created the offline-ready <strong>GavRan Farm Smart Tracker</strong> app and the <strong>Marathi Poultry Farming E-Book (₹99)</strong>.
          </p>
        ) : lang === "hi" ? (
          <p data-no-translate>
            कई पोल्ट्री फार्म मालिकों को रोज़ाना अंडा उत्पादन, चारा उपयोग, टीकाकरण, ग्राहक उधारी और लाभ-हानि का हिसाब कॉपी में रखने में परेशानी होती है। इसी ज़रूरत को समझकर हमने ऑफ़लाइन चलने वाला <strong>GavRan Farm Smart Tracker</strong> ऐप और <strong>मराठी कुक्कुटपालन ई-बुक (₹99)</strong> तैयार किया है।
          </p>
        ) : (
          <p data-no-translate>
            अनेक पोल्ट्री फार्म मालकांना रोजच्या अंडी उत्पादन, खाद्य वापर, लसीकरण, ग्राहक उधारी आणि नफा-तोट्याचा हिशोब वहीत ठेवताना अडचणी येतात. हीच गरज ओळखून आम्ही <strong>GavRan Farm Smart Tracker</strong> हे ऑफलाइन चालणारे मराठी ॲप आणि <strong>मराठी कुक्कुटपालन ई-बुक (₹99)</strong> तयार केले आहे.
          </p>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="आमचे प्रमुख विभाग" sub="Explore all sections of gavranfarm.in" />
        <nav aria-label="GavRan Farm प्रमुख विभाग">
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {SITELINK_NAV.filter((item) => item.to !== "/about").map((item) => {
              const Icon = ICON_BY_ROUTE[item.to];
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="flex items-start gap-3 rounded-2xl border bg-background p-3 transition-colors hover:border-primary/40 hover:bg-muted/60"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 font-display text-sm font-bold text-primary">
                        <span>{item.label}</span>
                        <ArrowRight className="size-3.5 shrink-0" />
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </Panel>

      <Panel>
        <SectionHeader title="संपर्क आणि पत्ता" sub="Contact GavRan Farm Team" />
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-2xl border bg-background p-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">फार्म पत्ता</p>
              <p className="text-xs text-muted-foreground">
                मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा, महाराष्ट्र
              </p>
            </div>
          </div>
          <a
            href="mailto:support@gavranfarm.in"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">ईमेल मदत</p>
              <p className="text-xs font-semibold text-primary">support@gavranfarm.in</p>
            </div>
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">WhatsApp / फोन</p>
              <p data-no-translate className="text-xs font-semibold text-primary">
                +91 9185266472
              </p>
            </div>
          </a>
          <a
            href="https://gavranfarm.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-start gap-2.5 rounded-2xl border bg-background p-3 hover:bg-muted/60"
          >
            <Globe className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold text-foreground">अधिकृत वेबसाइट</p>
              <p data-no-translate className="text-xs font-semibold text-primary">
                https://gavranfarm.in
              </p>
            </div>
          </a>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <Button asChild size="sm">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              <MessageCircle className="size-4" />
              WhatsApp वर संपर्क साधा
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/privacy">
              <ShieldCheck className="size-3.5" />
              गोपनीयता धोरण
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/terms">अटी व शर्ती</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/refund">परतावा धोरण</Link>
          </Button>
        </div>
      </Panel>

      <ReviewsSection />
    </div>
  );
}
