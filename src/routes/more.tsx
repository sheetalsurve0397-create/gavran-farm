import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  Download,
  ExternalLink,
  FlaskConical,
  Images,
  Lock,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Tag,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AccountSync } from "@/components/farm/account-sync";
import { Batches } from "@/components/farm/batches";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { WorkersSection } from "@/components/farm/workers-section";
import { UserGuide } from "@/components/site/user-guide";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { todayStr } from "@/lib/farm/dates";
import { farm, useDemoMode, useFarm, useFarms } from "@/lib/farm/store";
import { FREE_EBOOK_BUTTON_LABEL, PURCHASES } from "@/lib/plans";
import { isAnnualProActive, useProStatus } from "@/lib/pro";

export const Route = createFileRoute("/more")({
  head: () => ({
    meta: [
      { title: "अधिक आणि सेटिंग्ज | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "फार्म बदलणे, PRO प्लॅन्स, ई-बुक, WhatsApp मदत, पोल्ट्री बॅच आणि डेटा बॅकअप.",
      },
      { property: "og:title", content: "अधिक आणि सेटिंग्ज | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "फार्म बदलणे, PRO प्लॅन्स, ई-बुक, WhatsApp मदत, पोल्ट्री बॅच आणि डेटा बॅकअप.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: More,
});

function FarmSwitcher() {
  const meta = useFarms();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newVillage, setNewVillage] = useState("");

  return (
    <Panel>
      <SectionHeader
        title="फार्म बदला"
        sub="एकापेक्षा जास्त फार्म किंवा शेड स्वतंत्रपणे सांभाळा"
        right={
          <Button size="sm" variant="soft" onClick={() => setAdding(!adding)}>
            <Plus />
            नवीन फार्म
          </Button>
        }
      />
      <div className="grid gap-2">
        {meta.farms.map((f) => {
          const active = f.id === meta.activeId;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                if (!active) {
                  farm.switchFarm(f.id);
                  toast.success(`${f.name} सुरू केले`);
                }
              }}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                active ? "border-primary bg-tint-green text-primary" : "bg-card hover:bg-muted"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Building2 className="size-4 shrink-0" />
                <span className="truncate">{f.name}</span>
              </span>
              {active ? (
                <Check className="size-4 shrink-0" />
              ) : (
                <span className="text-xs text-muted-foreground">निवडा</span>
              )}
            </button>
          );
        })}
      </div>
      {adding ? (
        <form
          className="mt-3 grid gap-2.5 rounded-2xl border bg-muted/50 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) {
              toast.error("फार्मचे नाव भरा");
              return;
            }
            farm.addFarm(newName.trim(), newVillage.trim());
            setNewName("");
            setNewVillage("");
            setAdding(false);
            toast.success("नवीन फार्म जोडले आणि सुरू केले");
          }}
        >
          <input
            className="field"
            placeholder="नवीन फार्मचे नाव (उदा. शेड 2 - वाडी)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <input
            className="field"
            placeholder="गाव / पत्ता (ऐच्छिक)"
            value={newVillage}
            onChange={(e) => setNewVillage(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="soft" onClick={() => setAdding(false)}>
              रद्द करा
            </Button>
            <Button type="submit">फार्म जोडा</Button>
          </div>
        </form>
      ) : null}
    </Panel>
  );
}

function PlansAndSupport() {
  const pro = useProStatus();
  const isAnnualPro = isAnnualProActive(pro);
  return (
    <div className="grid gap-5">
      <Panel>
        <SectionHeader title="PRO प्लॅन्स आणि ई-बुक" sub="प्लॅन सक्रिय केल्यावर सर्व सुविधा अनलॉक" />
        {pro.isPro && !pro.isExpired ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold bg-pine px-3.5 py-2.5 text-xs font-bold text-pine-foreground">
            <span className="flex flex-wrap items-center gap-2 text-gold">
              <Crown className="size-4 shrink-0" />
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{isAnnualPro ? "वार्षिक PRO सक्रिय" : "मासिक PRO सक्रिय"}</span>
              {pro.daysRemaining != null ? (
                <span className="font-medium text-pine-foreground/85">
                  · {pro.daysRemaining} दिवस बाकी
                </span>
              ) : null}
            </span>
            {isAnnualPro ? (
              <Button
                asChild
                variant="gold"
                className="h-auto w-full whitespace-normal py-2.5 text-xs font-extrabold leading-snug"
              >
                <a
                  href={PURCHASES.yearly.freeEbookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{FREE_EBOOK_BUTTON_LABEL}</span>
                  <ExternalLink className="size-3.5 shrink-0" />
                </a>
              </Button>
            ) : null}
          </div>
        ) : pro.isExpired ? (
          <div className="mb-3 rounded-2xl border border-destructive/40 bg-tint-rose px-3.5 py-2 text-xs font-bold text-tint-rose-ink">
            तुमचा {pro.planType === "annual" ? "वार्षिक" : "मासिक"} PRO प्लॅन संपला आहे. कृपया पुन्हा सुरू करा.
          </div>
        ) : (
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-tint-amber px-3.5 py-2 text-xs font-bold text-tint-amber-ink">
            <Sparkles className="size-4 shrink-0" />
            <span>ॲप वापरण्यासाठी PRO प्लॅन सक्रिय करा</span>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-card-line bg-card p-4">
            <div className="text-sm font-bold text-primary">मासिक PRO</div>
            <div className="mt-1 font-display text-2xl font-extrabold">
              ₹{PURCHASES.monthly.price}/महिना
            </div>
            <Button asChild size="sm" className="mt-3 w-full">
              <a href={PURCHASES.monthly.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                मासिक PRO घ्या
              </a>
            </Button>
          </div>
          <div className="rounded-2xl border border-gold bg-pine p-4 text-pine-foreground">
            <div className="text-sm font-bold text-gold">वार्षिक PRO</div>
            <div className="mt-1 font-display text-2xl font-extrabold">
              ₹{PURCHASES.yearly.price}/वर्ष
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-gold">
              <Check className="size-3.5" />
              मोफत ई-बुक
            </div>
            <Button asChild size="sm" variant="gold" className="mt-3 w-full">
              <a href={PURCHASES.yearly.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                वार्षिक PRO घ्या
              </a>
            </Button>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button asChild variant="soft">
            <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
              <BookOpen />
              ebook.gavranfarm.in
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={PURCHASES.ebook.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              ई-बुक खरेदी करा (₹99)
            </a>
          </Button>
        </div>
      </Panel>

      <Panel>
        <SectionHeader title="WhatsApp मदत" sub="कोणत्याही मदतीसाठी थेट संपर्क साधा" />
        <Button asChild size="xl" className="w-full bg-[#1f5a2e] text-white hover:bg-[#184724]">
          <a
            href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%B8%E0%A4%BE%E0%A4%A0%E0%A5%80%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87."
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle />
            WhatsApp मदत · +91 9185266472
          </a>
        </Button>
      </Panel>
    </div>
  );
}

function SettingsForm() {
  const d = useFarm();
  const [farmName, setFarmName] = useState(d.settings.farmName);
  const [village, setVillage] = useState(d.settings.village);
  const [ownerName, setOwnerName] = useState(d.settings.ownerName);
  const [eggRate, setEggRate] = useState(d.settings.defaultEggRate ? String(d.settings.defaultEggRate) : "");
  const [birdRate, setBirdRate] = useState(d.settings.defaultBirdRate ? String(d.settings.defaultBirdRate) : "");
  useEffect(() => {
    setFarmName(d.settings.farmName);
    setVillage(d.settings.village);
    setOwnerName(d.settings.ownerName);
    setEggRate(d.settings.defaultEggRate ? String(d.settings.defaultEggRate) : "");
    setBirdRate(d.settings.defaultBirdRate ? String(d.settings.defaultBirdRate) : "");
  }, [d.settings]);
  return (
    <Panel>
      <SectionHeader title="फार्मची माहिती" sub="बॅनरवर दिसणारी माहिती व नेहमीचे दर" />
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const nextEggRate = Number(eggRate);
          const nextBirdRate = Number(birdRate);
          farm.updateSettings({
            farmName: farmName.trim() || "माझा पोल्ट्री फार्म",
            village: village.trim(),
            ownerName: ownerName.trim(),
            defaultEggRate: Number.isFinite(nextEggRate) && nextEggRate > 0 ? nextEggRate : 0,
            defaultBirdRate: Number.isFinite(nextBirdRate) && nextBirdRate > 0 ? nextBirdRate : 0,
          });
          toast.success("माहिती जतन झाली");
        }}
      >
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">फार्मचे नाव</span>
          <input className="field" value={farmName} onChange={(e) => setFarmName(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">गाव</span>
          <input className="field" value={village} onChange={(e) => setVillage(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">मालकाचे नाव</span>
          <input
            className="field"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">नेहमीचा अंडी दर (₹)</span>
            <input
              className="field"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder="उदा. 10"
              value={eggRate}
              onChange={(e) => setEggRate(e.target.value)}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">नेहमीचा पक्षी दर (₹)</span>
            <input
              className="field"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder="उदा. 400"
              value={birdRate}
              onChange={(e) => setBirdRate(e.target.value)}
            />
          </label>
        </div>
        <Button type="submit" size="xl">
          <Save />
          जतन करा
        </Button>
      </form>
    </Panel>
  );
}

function Backup() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingBackupText, setPendingBackupText] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  return (
    <Panel>
      <SectionHeader
        title="डेटा बॅकअप"
        sub="नोंदी या फोनमध्ये आणि लॉगिन असल्यास तुमच्या खात्यात साठवल्या जातात."
      />
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="soft"
          size="xl"
          onClick={() => {
            const blob = new Blob([JSON.stringify(farm.snapshotAll(), null, 2)], {
              type: "application/json",
            });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `gavranfarm-backup-${todayStr()}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          <Download />
          बॅकअप घ्या
        </Button>
        <Button variant="soft" size="xl" onClick={() => fileRef.current?.click()}>
          <Upload />
          बॅकअप भरा
        </Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            setPendingBackupText(await f.text());
          } catch {
            toast.error("ही बॅकअप फाईल वाचता आली नाही");
          }
        }}
      />
      <Button
        variant="ghost"
        className="mt-3 w-full text-destructive"
        onClick={() => setResetOpen(true)}
      >
        <RotateCcw />
        सर्व नोंदी पुसा
      </Button>

      <AlertDialog
        open={pendingBackupText !== null}
        onOpenChange={(open) => !open && setPendingBackupText(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>सध्याच्या सर्व नोंदी बॅकअपने बदलायच्या?</AlertDialogTitle>
            <AlertDialogDescription>
              निवडलेल्या फाईलमधील नोंदी सध्याच्या डेटाची जागा घेतील.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const text = pendingBackupText;
                setPendingBackupText(null);
                if (!text) return;
                try {
                  farm.replaceAllFromCloud(JSON.parse(text));
                  toast.success("बॅकअप भरला");
                } catch {
                  toast.error("ही बॅकअप फाईल वाचता आली नाही");
                }
              }}
            >
              बॅकअप भरा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>सर्व नोंदी कायमच्या पुसायच्या?</AlertDialogTitle>
            <AlertDialogDescription>
              हे परत आणता येणार नाही. आधी बॅकअप घेण्याचा सल्ला आहे.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                setResetOpen(false);
                farm.reset();
                toast.success("सर्व नोंदी पुसल्या");
              }}
            >
              पुसा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}

function More() {
  const pro = useProStatus();
  const demo = useDemoMode();
  const unlocked = demo || (pro.isPro && !pro.isExpired);

  return (
    <div className="grid gap-5">
      <PageTitle title="अधिक" sub="फार्म बदला, PRO प्लॅन्स, मदत आणि सेटिंग्ज" />
      {unlocked ? <FarmSwitcher /> : null}
      <PlansAndSupport />
      <AccountSync />
      <div className="grid grid-cols-2 gap-2">
        <Button asChild variant="soft">
          <Link to="/showcase">
            <Images />
            फार्म झलक
          </Link>
        </Button>
        <Button asChild variant="soft">
          <Link to="/lab">
            <FlaskConical />
            फार्म लॅब
          </Link>
        </Button>
        <Button asChild variant="soft">
          <Link to="/plans">
            <Tag />
            प्लॅन्स आणि ई-बुक
          </Link>
        </Button>
        <Button asChild variant="soft">
          <Link to="/demo">
            <Sparkles />
            मोफत सराव डेमो
          </Link>
        </Button>
        <UserGuide className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-secondary px-3 text-sm font-semibold text-primary" />
      </div>
      {unlocked ? (
        <>
          <Batches />
          <WorkersSection />
          <SettingsForm />
          <Backup />
        </>
      ) : (
        <Panel>
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Lock className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-primary">
                बॅचेस, फार्म सेटिंग्ज आणि बॅकअप
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                हे विभाग वापरण्यासाठी PRO प्लॅन सक्रिय करा.
              </p>
              <Button asChild size="sm" variant="gold" className="mt-3 font-bold">
                <Link to="/plans">प्लॅन्स पहा</Link>
              </Button>
            </div>
          </div>
        </Panel>
      )}
      <p className="text-center text-xs text-muted-foreground">GavRan Farm · इंटरनेट नसतानाही चालते</p>
    </div>
  );
}
