import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Bird,
  CheckSquare,
  Egg,
  FlaskConical,
  HandCoins,
  History,
  Lock,
  Receipt,
  Scale,
  ShoppingCart,
  Syringe,
  UserPlus,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import { RowActions } from "@/components/farm/row-actions";
import { useForms, type FormKind } from "@/components/farm/forms-context";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { Button } from "@/components/ui/button";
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
import { buildPageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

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

type ActionCard = {
  kind: FormKind;
  label: string;
  sub: string;
  icon: typeof Egg;
  tint: Tint;
};

const DAILY_CARDS: ActionCard[] = [
  {
    kind: "daily",
    label: "रोजची नोंद",
    sub: "अंडी, खाद्य वापर व मृत पक्षी",
    icon: Egg,
    tint: "amber",
  },
  {
    kind: "batch",
    label: "नवीन पक्षी आले",
    sub: "नवीन बॅच किंवा पक्षी आवक नोंद",
    icon: Bird,
    tint: "green",
  },
  {
    kind: "sale",
    label: "विक्री नोंदवा",
    sub: "अंडी, पक्षी, खत विक्री व उधारी",
    icon: ShoppingCart,
    tint: "green",
  },
  {
    kind: "expense",
    label: "खरेदी / खर्च",
    sub: "खाद्य खरेदी, औषध, वीज व मजुरी",
    icon: Receipt,
    tint: "rose",
  },
  {
    kind: "weight",
    label: "बॅच, वय व वजन",
    sub: "बॅचचे सरासरी वजन (ग्रॅम)",
    icon: Scale,
    tint: "sky",
  },
  {
    kind: "vaccine",
    label: "आरोग्य / लसीकरण",
    sub: "लस व औषधाची तारीख / आठवण",
    icon: Syringe,
    tint: "rose",
  },
  {
    kind: "hatch",
    label: "उबवणी व हॅचरी",
    sub: "इनक्युबेटर अंडी व निघालेली पिल्ले",
    icon: FlaskConical,
    tint: "green",
  },
  {
    kind: "feed",
    label: "खाद्य साठा खरेदी",
    sub: "थेट खाद्य साठ्यात जमा करा",
    icon: Wheat,
    tint: "sky",
  },
  {
    kind: "customer",
    label: "नवीन ग्राहक",
    sub: "नाव, मोबाईल व गाव खाते",
    icon: UserPlus,
    tint: "sky",
  },
  {
    kind: "task",
    label: "काम जोडा",
    sub: "आजचे फार्म काम किंवा आठवण",
    icon: CheckSquare,
    tint: "amber",
  },
];

const MONEY_PENDING_CARDS: ActionCard[] = [
  {
    kind: "payment",
    label: "ग्राहकाकडून उधारी मिळाली",
    sub: "ग्राहक खात्यातून येणे बाकी जमा",
    icon: HandCoins,
    tint: "lilac",
  },
  {
    kind: "supplierPayment",
    label: "पुरवठादाराचे बाकी पैसे दिले",
    sub: "खाद्य / खर्चाची देणी जमा करा",
    icon: Wallet,
    tint: "amber",
  },
  {
    kind: "transfer",
    label: "स्वतःचे पैसे हस्तांतरण",
    sub: "रोख ↔ बँक / UPI (नफा बदलत नाही)",
    icon: ArrowLeftRight,
    tint: "sky",
  },
];

type Item = {
  id: string;
  date: string;
  title: string;
  detail: string;
  edit: () => void;
  remove: (reason?: string) => void;
  tint: Tint;
  icon: typeof Egg;
};

function EntryTile({ card, unlocked, onOpen }: { card: ActionCard; unlocked: boolean; onOpen: () => void }) {
  const c = tintClasses(card.tint);
  const locked = !unlocked && isFormProOnly(card.kind);
  return (
    <button
      type="button"
      onClick={onOpen}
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
        <card.icon className="size-5" />
      </span>
      <div className="relative mt-3 font-display text-base font-bold">{card.label}</div>
      <div className="relative text-xs text-muted-foreground">{card.sub}</div>
    </button>
  );
}

function EntryPage() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked } = useUpgradePrompt();
  const [showAll, setShowAll] = useState(false);
  const customerName = (id: string) => d.customers.find((c) => c.id === id)?.name ?? "रोख ग्राहक";

  const allItems: Item[] = [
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
      remove: (reason?: string) => farm.deleteDaily(e.id, reason),
      tint: "amber" as Tint,
      icon: Egg,
    })),
    ...d.sales.map((s) => ({
      id: s.id,
      date: s.date,
      title: `${SALE_ITEM_LABELS[s.item]} विक्री · ${fmtRupee(s.total)}`,
      detail: `${customerName(s.customerId)}${s.total - s.paid > 0 ? ` · उधारी ${fmtRupee(s.total - s.paid)}` : ""}`,
      edit: () => open("sale", { editId: s.id }),
      remove: (reason?: string) => farm.deleteSale(s.id, reason),
      tint: "green" as Tint,
      icon: ShoppingCart,
    })),
    ...d.feedPurchases.map((p) => ({
      id: p.id,
      date: p.date,
      title: `खाद्य खरेदी · ${fmtKg(p.qtyKg)}`,
      detail: `${p.feedType} · ${fmtRupee(p.total)}`,
      edit: () => open("feed", { editId: p.id }),
      remove: (reason?: string) => farm.deleteFeedPurchase(p.id, reason),
      tint: "sky" as Tint,
      icon: Wheat,
    })),
    ...(d.expenses ?? []).map((ex) => ({
      id: ex.id,
      date: ex.date,
      title: `खर्च · ${ex.title} · ${fmtRupee(ex.amount)}`,
      detail: `${ex.category}${ex.supplier ? ` · ${ex.supplier}` : ""}`,
      edit: () => open("expense", { editId: ex.id }),
      remove: (reason?: string) => farm.deleteExpense(ex.id, reason),
      tint: "rose" as Tint,
      icon: Receipt,
    })),
    ...d.payments.map((p) => ({
      id: p.id,
      date: p.date,
      title: `उधारी जमा · ${fmtRupee(p.amount)}`,
      detail: customerName(p.customerId),
      edit: () => open("payment", { editId: p.id }),
      remove: (reason?: string) => farm.deletePayment(p.id, reason),
      tint: "lilac" as Tint,
      icon: HandCoins,
    })),
    ...(d.supplierPayments ?? []).map((sp) => ({
      id: sp.id,
      date: sp.date,
      title: `पुरवठादार पेमेंट · ${fmtRupee(sp.amount)}`,
      detail: sp.supplier,
      edit: () => open("supplierPayment", { editId: sp.id }),
      remove: (reason?: string) => farm.deleteSupplierPayment(sp.id, reason),
      tint: "lilac" as Tint,
      icon: Wallet,
    })),
    ...(d.transfers ?? []).map((tr) => ({
      id: tr.id,
      date: tr.date,
      title: `स्वतःचे पैसे हस्तांतरण · ${fmtRupee(tr.amount)}`,
      detail: tr.direction === "cash_to_bank" ? "रोख → बँक / UPI" : "बँक / UPI → रोख",
      edit: () => open("transfer", { editId: tr.id }),
      remove: (reason?: string) => farm.deleteTransfer(tr.id, reason),
      tint: "sky" as Tint,
      icon: ArrowLeftRight,
    })),
    ...d.hatches.map((h) => ({
      id: h.id,
      date: h.setDate,
      title: `हॅचरी · ${fmtNum(h.hatched)}/${fmtNum(h.eggsSet)} पिल्ले`,
      detail: h.note || "इनक्युबेटर नोंद",
      edit: () => open("hatch", { editId: h.id }),
      remove: (reason?: string) => farm.deleteHatch(h.id, reason),
      tint: "green" as Tint,
      icon: FlaskConical,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const items = showAll ? allItems : allItems.slice(0, 25);

  const correctionLog = d.correctionLog ?? [];

  return (
    <div className="grid gap-5">
      <PageTitle
        title="नोंद भरा"
        sub={
          unlocked
            ? "वर्गवारीनुसार योग्य कार्ड निवडा आणि झटपट नोंद करा"
            : "साध्या दैनंदिन नोंदी मोफत आहेत · कुलूप असलेल्या प्रगत नोंदी PRO मध्ये आहेत"
        }
      />

      <section className="grid gap-3">
        <SectionHeader
          title="फार्मच्या प्रमुख नोंदी"
          sub="रोजची नोंद, पक्षी आवक, विक्री, खर्च, बॅच, लसीकरण आणि हॅचरी"
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {DAILY_CARDS.map((card) => (
            <EntryTile
              key={card.kind}
              card={card}
              unlocked={unlocked}
              onOpen={() => open(card.kind)}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <SectionHeader
          title="पैशांचे बाकी व्यवहार"
          sub="ग्राहक उधारी वसुली, पुरवठादार देणी आणि रोख ↔ बँक/UPI हस्तांतरण"
        />
        <div className="grid gap-3 sm:grid-cols-3">
          {MONEY_PENDING_CARDS.map((card) => (
            <EntryTile
              key={card.kind}
              card={card}
              unlocked={unlocked}
              onOpen={() => open(card.kind)}
            />
          ))}
        </div>
      </section>

      <Panel>
        <SectionHeader title="अलीकडील नोंदी" sub="चुकीची नोंद असल्यास संपादित करा किंवा काढून टाका" />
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
        {allItems.length > 25 ? (
          <Button
            type="button"
            variant="soft"
            size="sm"
            className="mt-3 w-full"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? "कमी दाखवा" : `सर्व नोंदी पहा (${fmtNum(allItems.length)})`}
          </Button>
        ) : null}
      </Panel>

      <Panel>
        <SectionHeader
          title="दुरुस्ती इतिहास"
          sub="संपादित केलेल्या किंवा रद्द केलेल्या नोंदींची नोंद (Edit / Cancellation Log)"
          right={
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <History className="size-3.5" />
              {fmtNum(correctionLog.length)}
            </span>
          }
        />
        {correctionLog.length === 0 ? (
          <EmptyNote>अजून कोणतीही दुरुस्ती किंवा रद्द केलेली नोंद नाही.</EmptyNote>
        ) : (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b bg-muted/60 text-xs font-bold text-primary">
                  <th className="px-3 py-2.5">तारीख</th>
                  <th className="px-3 py-2.5">मूळ नोंद क्र.</th>
                  <th className="px-3 py-2.5">बदल / कारण</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {correctionLog.slice(0, 50).map((log) => (
                  <tr key={log.id} className="bg-card">
                    <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                      {formatDate(log.date)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs font-semibold text-foreground">
                      {log.originalEntryId.slice(0, 12)}
                      <span className="ml-1.5 font-sans font-normal text-muted-foreground">
                        ({log.entryType})
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          "mr-1.5 inline-flex rounded px-1.5 py-0.5 text-[10px] font-bold",
                          log.action === "delete"
                            ? "bg-tint-rose text-tint-rose-ink"
                            : "bg-tint-amber text-tint-amber-ink",
                        )}
                      >
                        {log.action === "delete" ? "रद्द" : "संपादन"}
                      </span>
                      <span className="text-foreground">{log.reason}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
