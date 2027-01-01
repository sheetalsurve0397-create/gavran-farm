import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  Download,
  ExternalLink,
  FileSpreadsheet,
  HelpCircle,
  Lock,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AccountSync } from "@/components/farm/account-sync";
import { AdminEbookButton } from "@/components/farm/admin-ebook-button";
import { AppLockCard } from "@/components/farm/app-lock-card";
import { Batches } from "@/components/farm/batches";
import { FarmProfileCard } from "@/components/farm/farm-profile-card";
import { useMobileCheckout } from "@/components/farm/mobile-checkout-dialog";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { PwaInstallCard } from "@/components/farm/pwa-install";
import { ThemeSelectorCard } from "@/components/farm/theme-switcher";
import { PlanComparisonTable, ProLockCard, useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { CustomerEbookButton } from "@/components/farm/customer-ebook-button";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { WorkersSection } from "@/components/farm/workers-section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import {
  backupToMobileCloudNow,
  restoreFromMobileCloudNow,
  useMobileSyncState,
  useSyncState,
} from "@/lib/farm/cloud-sync";
import { buildFarmCsv, downloadCsv } from "@/lib/farm/csv";
import { todayStr } from "@/lib/farm/dates";
import { farm, useFarm, useFarms } from "@/lib/farm/store";
import { FREE_EBOOK_BUTTON_LABEL, FREE_PLAN, PURCHASES, YEARLY_PLAN_META } from "@/lib/plans";
import { hasEbookAccess, isAnnualProActive, isProActive, useIsAdmin, useProStatus, useUserPlan } from "@/lib/pro";
import { useLang } from "@/lib/i18n";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/more")({
  head: () =>
    buildPageHead({
      title: "फार्म सेटिंग्ज व अधिक | Farm Settings, Backup & Support · GavRan Farm",
      description:
        "फार्म बदलणे, PRO प्लॅन्स, मोफत vs PRO तुलना, ई-बुक, WhatsApp मदत, पोल्ट्री बॅच आणि डेटा बॅकअप. Manage farm settings, backups & plans.",
      path: "/more",
    }),
  component: More,
});

function FarmSwitcher() {
  const meta = useFarms();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newVillage, setNewVillage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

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
          const isEditing = editingId === f.id;
          if (isEditing) {
            return (
              <form
                key={f.id}
                className="grid gap-2 rounded-2xl border border-primary bg-muted/50 p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!editName.trim()) {
                    toast.error("फार्मचे नाव भरा");
                    return;
                  }
                  farm.renameFarm(f.id, editName.trim());
                  setEditingId(null);
                  setEditName("");
                  toast.success("फार्मचे नाव अपडेट झाले");
                }}
              >
                <input
                  className="field"
                  placeholder="फार्मचे नाव"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button type="button" size="sm" variant="soft" onClick={() => setEditingId(null)}>
                    रद्द करा
                  </Button>
                  <Button type="submit" size="sm">
                    <Check />
                    बदल जतन करा
                  </Button>
                </div>
              </form>
            );
          }
          return (
            <div
              key={f.id}
              className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition-colors ${
                active ? "border-primary bg-tint-green text-primary" : "bg-card hover:bg-muted"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (!active) {
                    farm.switchFarm(f.id);
                    toast.success(`${f.name} सुरू केले`);
                  }
                }}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <Building2 className="size-4 shrink-0" />
                <span className="truncate">{f.name}</span>
                {active ? <Check className="ml-auto size-4 shrink-0" /> : null}
              </button>
              <div className="flex shrink-0 items-center gap-1">
                {!active ? (
                  <button
                    type="button"
                    onClick={() => {
                      farm.switchFarm(f.id);
                      toast.success(`${f.name} सुरू केले`);
                    }}
                    className="rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
                  >
                    निवडा
                  </button>
                ) : null}
                <button
                  type="button"
                  aria-label="फार्मचे नाव बदला"
                  title="संपादित करा"
                  onClick={() => {
                    setEditingId(f.id);
                    setEditName(f.name);
                  }}
                  className="grid size-8 place-items-center rounded-xl text-secondary-foreground hover:bg-accent"
                >
                  <Pencil className="size-3.5" />
                </button>
                {meta.farms.length > 1 ? (
                  <button
                    type="button"
                    aria-label="काढा"
                    title="काढा"
                    onClick={() => setDeleteTarget({ id: f.id, name: f.name })}
                    className="grid size-8 place-items-center rounded-xl text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                ) : null}
              </div>
            </div>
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

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>फार्म काढायचे का?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget ? `${deleteTarget.name} · ` : ""}हा फार्म आणि त्याच्या सर्व नोंदी कायमच्या काढल्या जातील. ही क्रिया परत आणता येणार नाही.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const target = deleteTarget;
                setDeleteTarget(null);
                if (target && farm.deleteFarm(target.id)) {
                  toast.success("फार्म काढले");
                }
              }}
            >
              काढा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}

function PlansAndSupport() {
  const lang = useLang();
  const pro = useProStatus();
  const isAdmin = useIsAdmin();
  const activePlan = useUserPlan();
  const proActive = isProActive(pro);
  const { openCheckout, openRestore } = useMobileCheckout();
  const isAnnualPro = isAnnualProActive(pro);
  const canReadEbook = hasEbookAccess(pro);
  return (
    <div className="grid gap-5">
      <Panel>
        <SectionHeader title="प्लॅन्स आणि ई-बुक" sub="मोफत बेसिक प्लॅन किंवा PRO — एक-क्लिक मोबाईल अनलॉक" />
        {proActive ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold bg-pine px-3.5 py-2.5 text-xs font-bold text-pine-foreground">
            <span className="flex flex-wrap items-center gap-2 text-gold">
              <Crown className="size-4 shrink-0" />
              <CheckCircle2 className="size-4 shrink-0" />
              <span data-no-translate={isAdmin ? true : undefined}>
                {isAdmin
                  ? lang === "en"
                    ? "Admin · All PRO Features Unlocked"
                    : lang === "hi"
                      ? "Admin · सभी PRO सुविधाएं अनलॉक"
                      : "Admin · सर्व PRO सुविधा अनलॉक"
                  : isAnnualPro
                    ? "वार्षिक PRO सक्रिय"
                    : "मासिक PRO सक्रिय"}
              </span>
              {pro.daysRemaining != null ? (
                <span className="font-medium text-pine-foreground/85">
                  · {pro.daysRemaining} दिवस बाकी
                </span>
              ) : null}
            </span>
            {isAdmin ? (
              <AdminEbookButton
                label={FREE_EBOOK_BUTTON_LABEL}
                className="w-full"
              />
            ) : canReadEbook ? (
              <CustomerEbookButton
                label={FREE_EBOOK_BUTTON_LABEL}
                mobileNumber={pro.mobileNumber}
                className="w-full"
              />
            ) : null}
          </div>
        ) : pro.deviceLocked ? (
          <div className="mb-3 rounded-2xl border border-destructive/40 bg-tint-rose px-3.5 py-2 text-xs font-bold text-tint-rose-ink">
            हा प्लॅन दुसऱ्या मोबाईलवर सुरू केला आहे. खालील बटणाने या मोबाईलवर परत आणा.
          </div>
        ) : pro.isExpired ? (
          <div className="mb-3 rounded-2xl border border-destructive/40 bg-tint-rose px-3.5 py-2 text-xs font-bold text-tint-rose-ink">
            तुमचा {pro.planType === "annual" ? "वार्षिक" : "मासिक"} PRO प्लॅन संपला आहे. सध्या मोफत बेसिक सुरू आहे.
          </div>
        ) : (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-tint-green px-3.5 py-2.5 text-xs font-bold text-primary">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              <span>
                {FREE_PLAN.name} (₹{FREE_PLAN.price}) सुरू आहे
              </span>
            </span>
            <span className="text-[11px] font-semibold text-muted-foreground">
              {activePlan === "free" ? FREE_PLAN.subtitle : ""}
            </span>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-card-line bg-card p-4">
            <div className="text-sm font-bold text-primary">मासिक PRO</div>
            <div className="mt-1 font-display text-2xl font-extrabold">
              ₹{PURCHASES.monthly.price}/महिना
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => openCheckout("monthly")}
              className="mt-3 w-full"
            >
              <Smartphone />
              मासिक PRO घ्या
            </Button>
          </div>
          <div className="rounded-2xl border-2 border-gold bg-pine p-4 text-pine-foreground">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="text-sm font-bold text-gold">वार्षिक PRO</div>
              <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-extrabold text-gold-foreground">
                {YEARLY_PLAN_META.badge}
              </span>
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold">
              ₹{PURCHASES.yearly.price}/वर्ष
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-gold">
              <Check className="size-3.5 shrink-0" />
              <span>{YEARLY_PLAN_META.bonus}</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="gold"
              onClick={() => openCheckout("annual")}
              className="mt-3 w-full font-extrabold"
            >
              <Smartphone />
              वार्षिक PRO घ्या
            </Button>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button asChild variant="soft">
            <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
              <BookOpen />
              ई-बुक झलक पहा
            </a>
          </Button>
          <Button type="button" variant="outline" onClick={() => openCheckout("ebook")}>
            <Smartphone />
            ई-बुक खरेदी करा (₹99)
          </Button>
        </div>
        <Button type="button" variant="soft" onClick={openRestore} className="mt-2 w-full">
          <ShieldCheck />
          आधीच पेमेंट केले? मोबाईल नंबरने सुरू करा
        </Button>
      </Panel>

      <Panel>
        <SectionHeader
          title="मदत व संपर्क"
          sub="कोणत्याही मदतीसाठी WhatsApp किंवा ईमेलद्वारे थेट संपर्क साधा"
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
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
          <Button asChild size="xl" variant="outline" className="w-full">
            <a href="mailto:support@gavranfarm.in?subject=GavRan%20Farm%20Support">
              <Mail />
              ईमेल मदत · support@gavranfarm.in
            </a>
          </Button>
        </div>
      </Panel>

      <Panel data-no-translate>
        <SectionHeader
          title={
            lang === "en"
              ? "Help & Guide (FAQ)"
              : lang === "hi"
                ? "मदद और मार्गदर्शन (FAQ)"
                : "मदत व मार्गदर्शन (FAQ)"
          }
          sub={
            lang === "en"
              ? "Steps to use the app and frequently asked questions"
              : lang === "hi"
                ? "ऐप उपयोग करने के चरण और अक्सर पूछे जाने वाले प्रश्न"
                : "ॲप वापरण्याच्या पायऱ्या आणि नेहमीचे प्रश्न"
          }
        />
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="step-1">
            <AccordionTrigger className="text-left text-sm font-bold text-foreground hover:no-underline">
              <span className="flex items-center gap-2">
                <HelpCircle className="size-4 shrink-0 text-primary" />
                {lang === "en"
                  ? "01 How to get started"
                  : lang === "hi"
                    ? "01 शुरुआत कैसे करें"
                    : "01 सुरुवात कशी करावी"}
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {lang === "en"
                ? "First, tap 'Edit / Update details' on the 'My Farm Info' card to enter your farm type (Mixed Poultry, Egg Production, or Broiler), farm name, and opening balances (birds, eggs, feed, cash, and bank/UPI). Every dashboard figure and account balance is calculated accurately from this automatically."
                : lang === "hi"
                  ? "सबसे पहले 'मेरे फार्म की जानकारी' कार्ड पर 'जानकारी संपादित / सुधारें' बटन दबाकर अपने फार्म का प्रकार (मिश्रित कुक्कुटपालन, अंडा उत्पादन या ब्रॉयलर), फार्म का नाम और शुरुआती शेष (पक्षी, अंडे, चारा, नकद व बैंक/UPI) भरें। इसी के आधार पर डैशबोर्ड और पैसों का हिसाब अपने आप सही गिना जाता है।"
                  : "प्रथम “माझ्या फार्मची माहिती” कार्डवरील “माहिती संपादित करा / दुरुस्ती करा” बटणाने तुमच्या फार्मचा प्रकार (मिश्रित कुक्कुटपालन, अंडी उत्पादन किंवा ब्रॉयलर), फार्मचे नाव आणि सुरुवातीची शिल्लक (पक्षी, अंडी, खाद्य, रोख व बँक/UPI) भरा. यावरून सर्व डॅशबोर्ड व पैशांचा हिशोब आपोआप अचूक मोजला जातो."}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="step-2">
            <AccordionTrigger className="text-left text-sm font-bold text-foreground hover:no-underline">
              <span className="flex items-center gap-2">
                <HelpCircle className="size-4 shrink-0 text-primary" />
                {lang === "en"
                  ? "02 Daily entries"
                  : lang === "hi"
                    ? "02 रोज़ की प्रविष्टि"
                    : "02 दररोजची नोंद"}
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {lang === "en"
                ? "Each day, open the 'Add Entry' tab and record eggs, feed used, and mortality under 'Daily Entry'. Use the separate cards for sales, purchases/expenses, and new bird arrivals. If any entry has a mistake, you can edit or delete it anytime — changes are recorded in Edit History."
                : lang === "hi"
                  ? "रोज़ 'प्रविष्टि' टैब में जाकर 'रोज़ की प्रविष्टि' से अंडे, चारा उपयोग और मृत्यु दर भरें। बिक्री, खरीद/खर्च और नए पक्षी आने की प्रविष्टि अलग-अलग कार्ड से करें। कोई गलती होने पर उसे संपादित या रद्द किया जा सकता है और उसका विवरण 'संपादन इतिहास' में सुरक्षित रहता है।"
                  : "दररोज “नोंद” टॅबमध्ये जाऊन “रोजची नोंद” मधून अंडी, खाद्य वापर आणि मृत्यूदर भरा. विक्री, खरेदी / खर्च आणि नवीन पक्षी आले याची नोंद वेगवेगळ्या कार्डमधून करा. एखादी नोंद चूक झाल्यास ती संपादित किंवा रद्द करता येते आणि त्याचा तपशील “दुरुस्ती इतिहास” मध्ये जतन राहतो."}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="step-3">
            <AccordionTrigger className="text-left text-sm font-bold text-foreground hover:no-underline">
              <span className="flex items-center gap-2">
                <HelpCircle className="size-4 shrink-0 text-primary" />
                {lang === "en"
                  ? "03 How to back up data"
                  : lang === "hi"
                    ? "03 डेटा का बैकअप कैसे लें"
                    : "03 डेटाची प्रत कशी घ्यावी"}
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {lang === "en"
                ? "On the PRO plan, you can download a complete JSON backup from the 'Data Backup (JSON Backup & Restore)' section below and export 'Download CSV Records' for Excel or sharing. When switching phones, restore your JSON file anytime, and automatic cloud backup stays active too."
                : lang === "hi"
                  ? "PRO प्लान में नीचे दिए 'डेटा बैकअप (JSON Backup & Restore)' अनुभाग से पूरा JSON बैकअप डाउनलोड कर सकते हैं और Excel या शेयरिंग के लिए 'प्रविष्टियाँ CSV डाउनलोड' उपलब्ध है। फ़ोन बदलते समय JSON फ़ाइल से डेटा वापस ला सकते हैं और क्लाउड बैकअप भी चालू रहता है।"
                  : "PRO प्लॅनमध्ये खालील “डेटा बॅकअप (JSON Backup & Restore)” विभागातून पूर्ण JSON बॅकअप डाउनलोड करता येतो आणि Excel किंवा शेअरिंगसाठी “नोंदी CSV डाउनलोड” उपलब्ध राहते. फोन बदलताना JSON फाईल “बॅकअप भरा (Restore)” ने परत आणता येते व क्लाउड बॅकअपही सुरू राहतो."}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="step-4">
            <AccordionTrigger className="text-left text-sm font-bold text-foreground hover:no-underline">
              <span className="flex items-center gap-2">
                <HelpCircle className="size-4 shrink-0 text-primary" />
                {lang === "en"
                  ? "04 PRO payment & renewal"
                  : lang === "hi"
                    ? "04 PRO भुगतान और नवीनीकरण"
                    : "04 PRO पेमेंट व नूतनीकरण"}
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {lang === "en"
                ? "The Free Basic Plan (₹0) stays active forever. For accounts ledger, batch/age/weight tracking, health & vaccination, hatchery logs, PDF reports, and CSV/JSON/cloud backup, choose Monthly PRO (₹99/month) or Annual PRO (₹799/year · Save ₹389 + free Poultry Guide E-Book). If you have already paid, tap 'Already paid? Activate with mobile number' to unlock right away."
                : lang === "hi"
                  ? "Free बेसिक प्लान (₹0) हमेशा चालू रहता है। पैसों का हिसाब, बैच/उम्र/वजन ट्रैकिंग, स्वास्थ्य व टीकाकरण, हैचरी प्रविष्टि, PDF रिपोर्ट और CSV/JSON/क्लाउड बैकअप के लिए मासिक PRO (₹99/महीना) या वार्षिक PRO (₹799/वर्ष · Save ₹389 + मुफ़्त पोल्ट्री गाइड ई-बुक) लें। पहले भुगतान कर चुके हैं तो 'पहले भुगतान किया? मोबाइल नंबर से शुरू करें' बटन से तुरंत चालू करें।"
                  : "Free बेसिक प्लॅन (₹0) कायम चालू राहतो. पैशांचा हिशोब, बॅच/वय/वजन ट्रॅकिंग, आरोग्य व लसीकरण, हॅचरी नोंद, PDF अहवाल आणि CSV/JSON/क्लाउड बॅकअपसाठी मासिक PRO (₹99/महिना) किंवा वार्षिक PRO (₹799/वर्ष · Save ₹389 + मोफत पोल्ट्री गाईड ई-बुक) घ्या. आधीच पेमेंट केले असल्यास “आधीच पेमेंट केले? मोबाईल नंबरने सुरू करा” या बटणावरून तुमचा प्लॅन लगेच सुरू करा."}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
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
  const pro = useProStatus();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const mobileSync = useMobileSyncState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingBackupText, setPendingBackupText] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const hasMobileCloud = Boolean(pro.isPro && !pro.isExpired && !pro.deviceLocked && pro.mobileNumber);

  const mobileSyncLabel =
    mobileSync.status === "syncing"
      ? "क्लाउडवर जतन होत आहे…"
      : mobileSync.status === "saved"
        ? `सर्व नोंदी +91 ${pro.mobileNumber} वर सुरक्षित जतन`
        : mobileSync.status === "offline"
          ? "इंटरनेट नाही — नंतर आपोआप बॅकअप होईल"
          : mobileSync.status === "locked"
            ? "हा मोबाईल लॉक आहे — पुन्हा जोडा"
            : mobileSync.status === "error"
              ? "बॅकअप जतन करताना अडचण — पुन्हा प्रयत्न होईल"
              : `तुमच्या +91 ${pro.mobileNumber} नंबरवर आपोआप बॅकअप होईल`;

  return (
    <Panel>
      <SectionHeader
        title="डेटा बॅकअप (JSON Backup & Restore)"
        sub={
          hasMobileCloud
            ? "सर्व शेती हिशोब व नोंदी या फोनमध्ये आणि तुमच्या मोबाईल नंबरवर आपोआप क्लाउडवर सेव्ह होतात."
            : "तुमचा डेटा या फोनमध्ये सुरक्षित राहतो. हवे तेव्हा JSON बॅकअप किंवा CSV फाईल डाउनलोड करा."
        }
      />
      {hasMobileCloud ? (
        <div className="mb-3 grid gap-2 rounded-2xl border border-primary/20 bg-tint-green/60 p-3">
          <div className="text-xs font-bold text-primary">{mobileSyncLabel}</div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={cloudBusy}
              onClick={async () => {
                setCloudBusy(true);
                try {
                  const res = await backupToMobileCloudNow();
                  if (res === "saved") toast.success("क्लाउड बॅकअप सुरक्षित जतन झाला!");
                  else if (res === "offline") toast.error("इंटरनेट नाही — नंतर प्रयत्न करा.");
                  else if (res === "locked") toast.error("हा मोबाईल लॉक केला आहे.");
                  else toast.error("बॅकअप जतन करता आला नाही.");
                } finally {
                  setCloudBusy(false);
                }
              }}
            >
              <Save className="size-3.5" />
              आत्ताच सेव्ह करा
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={cloudBusy}
              onClick={async () => {
                setCloudBusy(true);
                try {
                  const res = await restoreFromMobileCloudNow();
                  if (res === "restored") toast.success("क्लाउडवरील जुना डेटा परत आला!");
                  else if (res === "empty") toast.info("या नंबरवर अजून कोणताही क्लाउड बॅकअप नाही.");
                  else if (res === "locked") toast.error("हा मोबाईल लॉक केला आहे.");
                  else toast.error("डेटा परत आणता आला नाही.");
                } finally {
                  setCloudBusy(false);
                }
              }}
            >
              <RotateCcw className="size-3.5" />
              क्लाउडवरून आणा
            </Button>
          </div>
        </div>
      ) : (
        <div className="mb-3">
          <ProViewOnlyBanner feature="csvExport" />
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="soft"
          size="xl"
          onClick={() => {
            if (!unlocked) {
              openUpgradePrompt("jsonBackup");
              return;
            }
            const blob = new Blob([JSON.stringify(farm.snapshotAll(), null, 2)], {
              type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `gavranfarm-backup-${todayStr()}.json`;
            a.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast.success("बॅकअप फाईल डाऊनलोड झाली!");
          }}
        >
          {unlocked ? <Download /> : <Lock className="size-4 text-primary" />}
          JSON बॅकअप डाउनलोड
        </Button>
        <Button
          variant="soft"
          size="xl"
          onClick={() => {
            if (!unlocked) {
              openUpgradePrompt("jsonBackup");
              return;
            }
            fileRef.current?.click();
          }}
        >
          {unlocked ? <Upload /> : <Lock className="size-4 text-primary" />}
          बॅकअप भरा (Restore)
        </Button>
      </div>
      <Button
        variant="outline"
        size="xl"
        className="mt-3 w-full"
        onClick={() => {
          if (!unlocked) {
            openUpgradePrompt("csvExport");
            return;
          }
          const csv = buildFarmCsv(farm.snapshot());
          downloadCsv(`gavranfarm-records-${todayStr()}.csv`, csv);
          toast.success("नोंदी CSV फाईल डाऊनलोड झाली!");
        }}
      >
        {unlocked ? <FileSpreadsheet /> : <Lock className="size-4 text-primary" />}
        नोंदी CSV डाउनलोड
      </Button>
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
  const { unlocked } = useUpgradePrompt();
  const sync = useSyncState();

  return (
    <div className="grid gap-5">
      <PageTitle title="अधिक / मदत व मार्गदर्शन" sub="फार्म माहिती, Free vs PRO प्लॅन, बॅकअप, CSV डाउनलोड आणि FAQ" />
      <FarmProfileCard />
      <ThemeSelectorCard />
      <AppLockCard />
      {unlocked ? <FarmSwitcher /> : <ProLockCard feature="multiFarm" compact />}
      <PlansAndSupport />
      {!unlocked ? (
        <section className="grid gap-2.5">
          <SectionHeader title="मोफत vs PRO तुलना" sub="तुमच्या फार्मसाठी योग्य प्लॅन निवडा" />
          <PlanComparisonTable />
        </section>
      ) : null}
      <PwaInstallCard />
      {sync.status !== "signed-out" ? <AccountSync /> : null}
      <div className="grid grid-cols-2 gap-2">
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
      </div>
      {!unlocked ? <ProViewOnlyBanner feature="batches" /> : null}
      <Batches />
      {unlocked ? (
        <WorkersSection />
      ) : (
        <div className="grid gap-3">
          <ProLockCard feature="workers" compact />
          <ProLockCard feature="hatchery" compact />
        </div>
      )}
      <SettingsForm />
      <Backup />
      <p className="text-center text-xs text-muted-foreground">GavRan Farm · इंटरनेट नसतानाही चालते</p>
    </div>
  );
}
