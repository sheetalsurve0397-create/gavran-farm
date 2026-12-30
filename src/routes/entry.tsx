import { createFileRoute } from "@tanstack/react-router";
import {
  Bird,
  CheckSquare,
  Egg,
  FlaskConical,
  HandCoins,
  Lock,
  Receipt,
  Scale,
  ShoppingCart,
  Syringe,
  UserPlus,
  Wallet,
  Wheat,
} from "lucide-react";
import { RowActions } from "@/components/farm/row-actions";
import { useForms, type FormKind } from "@/components/farm/forms-context";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import {
  EmptyNote,
  PageTitle,
  Panel,
  SectionHeader,
  tintClasses,
  type Tint,
} from "@/components/farm/ui-bits";
import { formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS } from "@/lib/farm/types";
import { isFormProOnly } from "@/lib/plans";
import { cn } from "@/lib/utils";

import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/entry")({
  head: () =>
    buildPageHead({
      title: "दैनंदिन नोंद भरा | Daily Farm Entry · GavRan Farm",
      description:
        "अंडी, खाद्य, विक्री, खर्च, खाद्य खरेदी, बॅच आणि लसीकरणाची नवीन नोंद झटपट भरा. Record daily eggs, feed, sales, expenses & vaccinations.",
      path: "/entry",
    }),
  component: EntryPage,
});

const TILES: { kind: FormKind; label: string; sub: string; icon: typeof Egg; tint: Tint }[] = [
  {
    kind: "daily",
    label: "रोजची नोंद",
    sub: "रोजची अंडी, खाद्य वापर, मृत पक्षी",
    icon: Egg,
    tint: "amber",
  },
  { kind: "feed", label: "खाद्य खरेदी", sub: "खाद्य साठ्यात जमा", icon: Wheat, tint: "sky" },
  {
    kind: "sale",
    label: "विक्री",
    sub: "अंडी, पक्षी, खत विक्री व उधारी",
    icon: ShoppingCart,
    tint: "green",
  },
  { kind: "expense", label: "खर्च", sub: "औषध, वीज, मजुरी व इतर खर्च", icon: Receipt, tint: "rose" },
  {
    kind: "payment",
    label: "जमा रक्कम",
    sub: "ग्राहकाकडून उधारी वसुली",
    icon: HandCoins,
    tint: "lilac",
  },
  { kind: "batch", label: "नवीन बॅच", sub: "नवीन पक्षी आणले", icon: Bird, tint: "green" },
  { kind: "customer", label: "नवीन ग्राहक", sub: "नाव, मोबाईल, गाव", icon: UserPlus, tint: "sky" },
  { kind: "vaccine", label: "लसीकरण आठवण", sub: "लस / औषधाची तारीख", icon: Syringe, tint: "rose" },
  { kind: "task", label: "काम जोडा", sub: "आजचे काम किंवा आठवण", icon: CheckSquare, tint: "amber" },
  {
    kind: "supplierPayment",
    label: "पुरवठादार पेमेंट",
    sub: "बाकी देणी जमा करा",
    icon: Wallet,
    tint: "lilac",
  },
  {
    kind: "weight",
    label: "वजन नोंद",
    sub: "बॅचचे सरासरी वजन (ग्रॅम)",
    icon: Scale,
    tint: "sky",
  },
  {
    kind: "hatch",
    label: "हॅचरी नोंद",
    sub: "इनक्युबेटर अंडी व पिल्ले",
    icon: FlaskConical,
    tint: "green",
  },
];

type Item = {
  id: string;
  date: string;
  title: string;
  detail: string;
  edit: () => void;
  remove: () => void;
  tint: Tint;
  icon: typeof Egg;
};

function EntryPage() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked } = useUpgradePrompt();
  const customerName = (id: string) => d.customers.find((c) => c.id === id)?.name ?? "रोख ग्राहक";

  const items: Item[] = [
    ...d.daily.map((e) => ({
      id: e.id,
      date: e.date,
      title: `अंडी ${fmtNum(e.eggs)} · खाद्य ${fmtKg(e.feedUsedKg)}`,
      detail:
        [
          e.brokenEggs ? `फुटलेली ${fmtNum(e.brokenEggs)}` : "",
          e.mortality ? `मृत पक्षी ${fmtNum(e.mortality)}` : "",
        ]
          .filter(Boolean)
          .join(" · ") || "रोजची नोंद",
      edit: () => open("daily", { editId: e.id }),
      remove: () => farm.deleteDaily(e.id),
      tint: "amber" as Tint,
      icon: Egg,
    })),
    ...d.sales.map((s) => ({
      id: s.id,
      date: s.date,
      title: `${SALE_ITEM_LABELS[s.item]} विक्री · ${fmtRupee(s.total)}`,
      detail: `${customerName(s.customerId)}${s.total - s.paid > 0 ? ` · उधारी ${fmtRupee(s.total - s.paid)}` : ""}`,
      edit: () => open("sale", { editId: s.id }),
      remove: () => farm.deleteSale(s.id),
      tint: "green" as Tint,
      icon: ShoppingCart,
    })),
    ...d.feedPurchases.map((p) => ({
      id: p.id,
      date: p.date,
      title: `खाद्य खरेदी · ${fmtKg(p.qtyKg)}`,
      detail: `${p.feedType} · ${fmtRupee(p.total)}`,
      edit: () => open("feed", { editId: p.id }),
      remove: () => farm.deleteFeedPurchase(p.id),
      tint: "sky" as Tint,
      icon: Wheat,
    })),
    ...(d.expenses ?? []).map((ex) => ({
      id: ex.id,
      date: ex.date,
      title: `खर्च · ${ex.title} · ${fmtRupee(ex.amount)}`,
      detail: `${ex.category}${ex.supplier ? ` · ${ex.supplier}` : ""}`,
      edit: () => open("expense", { editId: ex.id }),
      remove: () => farm.deleteExpense(ex.id),
      tint: "rose" as Tint,
      icon: Receipt,
    })),
    ...d.payments.map((p) => ({
      id: p.id,
      date: p.date,
      title: `जमा · ${fmtRupee(p.amount)}`,
      detail: customerName(p.customerId),
      edit: () => open("payment", { editId: p.id }),
      remove: () => farm.deletePayment(p.id),
      tint: "lilac" as Tint,
      icon: HandCoins,
    })),
    ...(d.supplierPayments ?? []).map((sp) => ({
      id: sp.id,
      date: sp.date,
      title: `पुरवठादार पेमेंट · ${fmtRupee(sp.amount)}`,
      detail: sp.supplier,
      edit: () => open("supplierPayment", { editId: sp.id }),
      remove: () => farm.deleteSupplierPayment(sp.id),
      tint: "lilac" as Tint,
      icon: Wallet,
    })),
    ...d.hatches.map((h) => ({
      id: h.id,
      date: h.setDate,
      title: `हॅचरी · ${fmtNum(h.hatched)}/${fmtNum(h.eggsSet)} पिल्ले`,
      detail: h.note || "इनक्युबेटर नोंद",
      edit: () => open("hatch", { editId: h.id }),
      remove: () => farm.deleteHatch(h.id),
      tint: "green" as Tint,
      icon: FlaskConical,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 25);

  return (
    <div className="grid gap-5">
      <PageTitle
        title="नोंद भरा"
        sub={
          unlocked
            ? "कोणती नोंद भरायची ते निवडा"
            : "साध्या नोंदी मोफत आहेत · कुलूप असलेल्या नोंदी PRO प्लॅनमध्ये उपलब्ध आहेत"
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {TILES.map((t) => {
          const c = tintClasses(t.tint);
          const locked = !unlocked && isFormProOnly(t.kind);
          return (
            <button
              key={t.kind}
              type="button"
              onClick={() => open(t.kind)}
              className={cn(
                "relative overflow-hidden rounded-2xl border p-4 text-left shadow-card transition-transform active:scale-[0.98]",
                locked ? "border-gold/55 bg-tint-amber/15" : "bg-card",
              )}
            >
              <div className={cn("corner-blob opacity-60", c.bg)} />
              {locked ? (
                <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-pine px-1.5 py-0.5 text-[10px] font-extrabold text-gold">
                  <Lock className="size-2.5" />
                  <span data-no-translate>PRO</span>
                </span>
              ) : null}
              <span
                className={cn(
                  "relative grid size-10 place-items-center rounded-xl",
                  c.bg,
                  c.ink,
                  locked && "opacity-80",
                )}
              >
                <t.icon className="size-5" />
              </span>
              <div className="relative mt-3 font-display text-base font-bold">{t.label}</div>
              <div className="relative text-xs text-muted-foreground">{t.sub}</div>
            </button>
          );
        })}
      </div>

      <Panel>
        <SectionHeader title="अलीकडील नोंदी" sub="चुकीची नोंद असल्यास संपादित करा" />
        {items.length === 0 ? (
          <EmptyNote>अजून कोणतीही नोंद नाही. वरून पहिली नोंद भरा.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {items.map((it) => {
              const c = tintClasses(it.tint);
              return (
                <li
                  key={it.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 py-2.5"
                >
                  <span className={cn("grid size-9 place-items-center rounded-xl", c.bg, c.ink)}>
                    <it.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{it.title}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(it.date)} · {it.detail}
                    </div>
                  </div>
                  <div className="col-start-2 flex justify-end">
                    <RowActions onEdit={it.edit} onDelete={it.remove} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
