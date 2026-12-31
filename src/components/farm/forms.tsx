import {
  AlertTriangle,
  ArrowLeftRight,
  Banknote,
  Bird,
  Calendar,
  ChevronDown,
  ChevronUp,
  Egg,
  FlaskConical,
  HandCoins,
  Layers,
  Lock,
  Receipt,
  Scale,
  ShoppingCart,
  Syringe,
  UserPlus,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { Button } from "@/components/ui/button";
import { isFormProOnly } from "@/lib/plans";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  batchBirds,
  customerBalance,
  eggStock,
  FEED_TYPES,
  feedStock,
  supplierLedgers,
  totalBirds,
} from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee, fromKg, toKg, type FeedUnit } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import {
  BATCH_KIND_LABELS,
  type BatchKind,
  MORTALITY_CAUSES,
  SALE_ITEM_LABELS,
  SALE_ITEM_UNITS,
  type SaleItem,
} from "@/lib/farm/types";
import { scheduleForBatch } from "@/lib/farm/vaccines";
import { cn } from "@/lib/utils";
import { useForms, type FormKind } from "./forms-context";
import { VetDisclaimer } from "./ui-bits";

const n = (v: string) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
};
const str = (x: number | undefined) => (x ? String(x) : "");

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      {children}
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function NumInput(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  step?: string;
  autoFocus?: boolean;
}) {
  return (
    <input
      className="field"
      type="number"
      inputMode="decimal"
      min="0"
      step={props.step ?? "any"}
      value={props.value}
      placeholder={props.placeholder ?? "0"}
      autoFocus={props.autoFocus}
      onChange={(e) => props.onChange(e.target.value)}
    />
  );
}

/** Quantity box with a किलो / ग्रॅम switch; value is converted to kg on save */
function FeedQty({
  value,
  unit,
  onValue,
  onUnit,
  autoFocus,
}: {
  value: string;
  unit: FeedUnit;
  onValue: (v: string) => void;
  onUnit: (u: FeedUnit) => void;
  autoFocus?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
      <NumInput value={value} onChange={onValue} {...(autoFocus ? { autoFocus } : {})} />
      <div className="flex h-11 rounded-xl bg-muted p-1" role="radiogroup" aria-label="एकक">
        {(["kg", "g"] as const).map((u) => (
          <button
            key={u}
            type="button"
            role="radio"
            aria-checked={unit === u}
            onClick={() => onUnit(u)}
            className={cn(
              "rounded-lg px-2.5 text-sm font-semibold text-muted-foreground transition-colors",
              unit === u && "bg-card text-primary shadow-card",
            )}
          >
            {u === "kg" ? "किलो" : "ग्रॅम"}
          </button>
        ))}
      </div>
    </div>
  );
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      className="field"
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
    />
  );
}

/** Uniform date picker header row with "आज" + "बदला" quick buttons */
function QuickDateField({
  label = "तारीख",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const today = todayStr();
  const [editing, setEditing] = useState(value !== today);
  const isToday = value === today;

  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onChange(today);
              setEditing(false);
            }}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
              isToday ? "bg-pine text-pine-foreground" : "bg-secondary text-primary hover:bg-muted",
            )}
          >
            आज
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-lg border border-card-line bg-background px-2.5 py-1 text-xs font-bold text-primary hover:bg-muted"
          >
            बदला
          </button>
        </div>
      </div>
      {editing ? (
        <DateInput value={value} onChange={onChange} />
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex h-10 w-full items-center gap-2 rounded-xl border border-input bg-background px-3 text-left text-sm font-semibold text-foreground"
        >
          <Calendar className="size-4 text-primary" />
          <span>{formatDate(value)}</span>
        </button>
      )}
    </div>
  );
}

/** Collapsible "+ इतर ऐच्छिक तपशील" disclosure for note / remarks */
function OptionalNoteField({
  value,
  onChange,
  placeholder = "उदा. शेरा किंवा विशेष नोंद",
  defaultOpen = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen || Boolean(value.trim()));
  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between rounded-xl border border-dashed border-card-line bg-muted/40 px-3 py-2 text-xs font-bold text-primary hover:bg-muted"
      >
        <span>+ इतर ऐच्छिक तपशील</span>
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>
      {open ? (
        <Field label="टीप / शेरा">
          <input
            className="field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        </Field>
      ) : null}
    </div>
  );
}

function Shell({
  title,
  desc,
  children,
  onSubmit,
  submitLabel = "नोंद जतन करा",
}: {
  title: string;
  desc?: string;
  children: ReactNode;
  onSubmit: () => boolean;
  submitLabel?: string;
}) {
  const { close } = useForms();
  const handle = (e: FormEvent) => {
    e.preventDefault();
    if (onSubmit()) close();
  };
  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle className="font-display text-xl font-extrabold text-primary">
          {title}
        </DialogTitle>
        {desc ? <DialogDescription>{desc}</DialogDescription> : null}
      </DialogHeader>
      <form onSubmit={handle} className="grid gap-3.5">
        {children}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button type="button" variant="soft" size="xl" onClick={close}>
            रद्द करा
          </Button>
          <Button
            type="submit"
            size="xl"
            className="bg-pine text-pine-foreground hover:bg-primary-deep"
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </>
  );
}

function BatchSelect({
  value,
  onChange,
  allowNone = true,
}: {
  value: string;
  onChange: (v: string) => void;
  allowNone?: boolean;
}) {
  const d = useFarm();
  return (
    <select
      className="field"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={!allowNone}
    >
      {allowNone ? <option value="">सर्व / बॅच नाही</option> : <option value="">बॅच निवडा</option>}
      {d.batches.map((b) => (
        <option key={b.id} value={b.id}>
          {b.name} ({fmtNum(batchBirds(d, b.id))} पक्षी)
        </option>
      ))}
    </select>
  );
}

const UPDATE_LABEL = "बदल जतन करा";

/** 1. "एकत्र रोजची नोंद" form */
function DailyForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.daily.find((x) => x.id === preset.editId) : undefined;
  const feed0 = fromKg(ex?.feedUsedKg ?? 0);
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [batchId, setBatchId] = useState(
    ex
      ? ex.batchId
      : preset.batchId
        ? preset.batchId
        : d.batches.length === 1
          ? (d.batches[0]?.id ?? "")
          : "",
  );
  const [feedType, setFeedType] = useState(ex?.feedType ?? "लेयर खाद्य");
  const [eggs, setEggs] = useState(str(ex?.eggs));
  const [broken, setBroken] = useState(str(ex?.brokenEggs));
  const [homeEggs, setHomeEggs] = useState(str(ex?.homeEggs));
  const [feed, setFeed] = useState(feed0.value);
  const [unit, setUnit] = useState<FeedUnit>(feed0.unit);
  const [mortality, setMortality] = useState(str(ex?.mortality));
  const [mortalityCause, setMortalityCause] = useState(ex?.mortalityCause ?? MORTALITY_CAUSES[0]);
  const [note, setNote] = useState(ex?.note ?? "");

  const feedUsedKg = toKg(n(feed), unit);
  const currentFeedStock = feedStock(d) + (ex ? ex.feedUsedKg : 0);
  const remainingFeedAfter = Math.round((currentFeedStock - feedUsedKg) * 100) / 100;
  const duplicateOnDate = !ex && d.daily.some((e) => e.date === date);

  return (
    <Shell
      title={ex ? "रोजची नोंद संपादित करा" : "एकत्र रोजची नोंद"}
      desc="अंडी, घरगुती वापर, वापरलेले खाद्य आणि मृत पक्षी एकाच वेळी नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!eggs && !broken && !homeEggs && !feed && !mortality) {
          toast.error("किमान एक आकडा भरा");
          return false;
        }
        if (n(broken) + n(homeEggs) > n(eggs) && n(eggs) > 0) {
          toast.error("फुटलेली व घरगुती अंडी एकूण अंड्यांपेक्षा जास्त असू शकत नाहीत");
          return false;
        }
        const rec = {
          date,
          batchId,
          feedType,
          eggs: n(eggs),
          brokenEggs: n(broken),
          homeEggs: n(homeEggs),
          feedUsedKg,
          mortality: n(mortality),
          ...(n(mortality) > 0 ? { mortalityCause } : { mortalityCause: "" }),
          note,
        };
        if (ex) farm.updateDaily(ex.id, rec);
        else farm.addDaily(rec);
        toast.success(ex ? "नोंद अपडेट झाली" : "रोजची नोंद जतन झाली");
        return true;
      }}
    >
      {duplicateOnDate ? (
        <div className="flex items-start gap-2 rounded-xl border border-alert-line bg-alert p-2.5 text-xs font-semibold text-alert-ink">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            {formatDate(date)} साठी आजची नोंद आधीच जतन आहे. दुहेरी नोंद टाळण्यासाठी खात्री करून जतन करा.
          </span>
        </div>
      ) : null}

      <QuickDateField value={date} onChange={setDate} />

      <div className="grid grid-cols-2 gap-3">
        <Field label="खाद्य प्रकार">
          <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
            {FEED_TYPES.map((ft) => (
              <option key={ft} value={ft}>
                {ft}
              </option>
            ))}
          </select>
        </Field>
        <Field label="बॅच (ऐच्छिक)">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Field label="आजची अंडी">
          <NumInput value={eggs} onChange={setEggs} step="1" autoFocus />
        </Field>
        <Field label="फुटलेली अंडी">
          <NumInput value={broken} onChange={setBroken} step="1" />
        </Field>
        <Field label="घरगुती वापर">
          <NumInput value={homeEggs} onChange={setHomeEggs} step="1" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="आज वापरलेले खाद्य (किलो)">
          <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
        </Field>
        <Field label="आज मृत्यू झालेले पक्षी">
          <NumInput value={mortality} onChange={setMortality} step="1" />
        </Field>
      </div>

      {n(mortality) > 0 ? (
        <Field label="मृत्यूचे कारण (ऐच्छिक)">
          <select
            className="field"
            value={mortalityCause}
            onChange={(e) => setMortalityCause(e.target.value)}
          >
            {MORTALITY_CAUSES.map((cause) => (
              <option key={cause} value={cause}>
                {cause}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-sm font-bold text-tint-green-ink">
        सध्याच्या साठ्यानंतर खाद्य: <span className="tabular-nums">{fmtKg(remainingFeedAfter)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. पाणी बदलले" />
    </Shell>
  );
}

/** 2. "अंडी / खाद्य" focused daily eggs & feed form */
function EggsFeedForm() {
  const d = useFarm();
  const [date, setDate] = useState(todayStr());
  const [feedType, setFeedType] = useState("लेयर खाद्य");
  const [eggs, setEggs] = useState("");
  const [broken, setBroken] = useState("");
  const [homeEggs, setHomeEggs] = useState("");
  const [feed, setFeed] = useState("");
  const [unit, setUnit] = useState<FeedUnit>("kg");
  const [note, setNote] = useState("");

  const feedUsedKg = toKg(n(feed), unit);
  const remainingFeedAfter = Math.round((feedStock(d) - feedUsedKg) * 100) / 100;

  return (
    <Shell
      title="अंडी / खाद्य"
      desc="मिळालेली अंडी, घरगुती वापर आणि वापरलेल्या खाद्याची नोंद."
      onSubmit={() => {
        if (!eggs && !broken && !homeEggs && !feed) {
          toast.error("अंडी किंवा खाद्य प्रमाण भरा");
          return false;
        }
        if (n(broken) + n(homeEggs) > n(eggs) && n(eggs) > 0) {
          toast.error("फुटलेली व घरगुती अंडी एकूण अंड्यांपेक्षा जास्त असू शकत नाहीत");
          return false;
        }
        farm.addDaily({
          date,
          batchId: d.batches.length === 1 ? (d.batches[0]?.id ?? "") : "",
          feedType,
          eggs: n(eggs),
          brokenEggs: n(broken),
          homeEggs: n(homeEggs),
          feedUsedKg,
          mortality: 0,
          note: note.trim(),
        });
        toast.success("अंडी / खाद्य नोंद जतन झाली");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <Field label="खाद्य प्रकार">
        <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
          {FEED_TYPES.map((ft) => (
            <option key={ft} value={ft}>
              {ft}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-3 gap-2">
        <Field label="मिळालेली अंडी">
          <NumInput value={eggs} onChange={setEggs} step="1" autoFocus />
        </Field>
        <Field label="फुटलेली अंडी">
          <NumInput value={broken} onChange={setBroken} step="1" />
        </Field>
        <Field label="घरगुती वापर (अंडी)">
          <NumInput value={homeEggs} onChange={setHomeEggs} step="1" />
        </Field>
      </div>

      <Field label="आज वापरलेले खाद्य (किलो)">
        <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
      </Field>

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-sm font-bold text-tint-green-ink">
        सध्याच्या साठ्यानंतर खाद्य: <span className="tabular-nums">{fmtKg(remainingFeedAfter)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

/** 3. "विक्री" form with tray calculator, inline new customer, payment channel & live bill bar */
function SaleForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.sales.find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [customerId, setCustomerId] = useState(ex?.customerId ?? preset.customerId ?? "");
  const [newCustomerMode, setNewCustomerMode] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [item, setItem] = useState<SaleItem>(ex?.item ?? "eggs");
  const [batchId, setBatchId] = useState(ex?.batchId ?? "");
  const [countInTrays, setCountInTrays] = useState(!ex);
  const [trays, setTrays] = useState("");
  const [looseEggs, setLooseEggs] = useState("");
  const [qty, setQty] = useState(str(ex?.qty));
  const [rate, setRate] = useState(
    ex
      ? str(ex.rate)
      : str(d.settings.defaultEggRate),
  );
  const [rateEdited, setRateEdited] = useState(Boolean(ex));
  const [paid, setPaid] = useState(str(ex?.paid));
  const rawSaleNote = ex?.note ?? "";
  const matchedSaleMode = (["रोख", "ऑनलाइन-UPI", "बँक"] as const).find(
    (m) => rawSaleNote === m || rawSaleNote.startsWith(`${m} · `),
  );
  const initialSaleNote = matchedSaleMode
    ? rawSaleNote === matchedSaleMode
      ? ""
      : rawSaleNote.slice(`${matchedSaleMode} · `.length)
    : rawSaleNote;
  const [payMode, setPayMode] = useState<"रोख" | "ऑनलाइन-UPI" | "बँक">(matchedSaleMode ?? "रोख");
  const [note, setNote] = useState(initialSaleNote);

  const effectiveQty =
    item === "eggs" && countInTrays ? Math.max(0, n(trays) * 30 + n(looseEggs)) : n(qty);
  const total = Math.round(effectiveQty * n(rate) * 100) / 100;
  const paidVal = Math.min(total, n(paid));
  const due = Math.max(0, total - paidVal);

  const eggsAvailable = eggStock(d) + (ex && ex.item === "eggs" ? ex.qty : 0);
  const selectedCustomerName = d.customers.find((c) => c.id === customerId)?.name ?? "";

  return (
    <Shell
      title={ex ? "विक्री संपादित करा" : "विक्री"}
      desc="विक्री, अंडी ट्रे मोजणी आणि उधारीचा हिशोब."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (effectiveQty <= 0) {
          toast.error("संख्या / प्रमाण भरा");
          return false;
        }
        if (n(paid) > total && total > 0) {
          toast.error("मिळालेले पैसे एकूण बिलापेक्षा जास्त आहेत");
          return false;
        }
        if (due > 0 && !customerId && !customerName.trim()) {
          toast.error("उधारीसाठी ग्राहक निवडा किंवा ग्राहकाचे नाव भरा");
          return false;
        }
        if (item === "eggs" && effectiveQty > eggsAvailable) {
          toast.error(`शिल्लक अंडी फक्त ${fmtNum(eggsAvailable)} आहेत`);
          return false;
        }

        let finalCustomerId = customerId;
        if (!finalCustomerId && (newCustomerMode || customerName.trim())) {
          if (customerName.trim()) {
            finalCustomerId = farm.addCustomer({
              name: customerName.trim(),
              phone: customerPhone.trim(),
              village: "",
            });
          }
        }

        const modeNote = [payMode, note.trim()].filter(Boolean).join(" · ");
        const rec = {
          date,
          customerId: finalCustomerId,
          item,
          batchId: item === "birds" ? batchId : "",
          qty: effectiveQty,
          rate: n(rate),
          total,
          paid: paidVal,
          note: modeNote,
        };
        if (ex) farm.updateSale(ex.id, rec);
        else farm.addSale(rec);
        toast.success(
          ex
            ? "विक्री अपडेट झाली"
            : due > 0
              ? `विक्री जतन झाली · ${fmtRupee(due)} उधारी`
              : "विक्री जतन झाली",
        );
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <Field label="ग्राहक निवडा">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <select
            className="field"
            value={newCustomerMode ? "__new__" : customerId}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "__new__") {
                setNewCustomerMode(true);
                setCustomerId("");
              } else {
                setNewCustomerMode(false);
                setCustomerId(v);
              }
            }}
          >
            <option value="">रोख ग्राहक (नाव नाही)</option>
            {d.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            {!ex ? <option value="__new__">+ नवीन ग्राहक</option> : null}
          </select>
          {!ex ? (
            <Button
              type="button"
              variant="soft"
              className="h-11 whitespace-nowrap"
              onClick={() => {
                setNewCustomerMode((v) => !v);
                setCustomerId("");
              }}
            >
              + नवीन ग्राहक
            </Button>
          ) : null}
        </div>
      </Field>

      {newCustomerMode || (!customerId && !ex) ? (
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="ग्राहकाचे नाव">
            <input
              className="field"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="उदा. रमेश पाटील"
            />
          </Field>
          <Field label="मोबाईल (ऐच्छिक)">
            <input
              className="field"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="98xxxxxxxx"
            />
          </Field>
        </div>
      ) : (
        <div className="rounded-xl bg-muted/60 px-3 py-2 text-xs font-semibold text-foreground">
          ग्राहकाचे नाव: <span className="text-primary">{selectedCustomerName || "रोख ग्राहक"}</span>
        </div>
      )}

      <div className="grid gap-1.5">
        <span className="text-sm font-semibold text-foreground">काय विकले?</span>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "eggs", label: "अंडी" },
              { id: "birds", label: "पक्षी" },
              { id: "other", label: "इतर" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setItem(opt.id);
                if (!ex && !rateEdited) {
                  setRate(
                    opt.id === "eggs"
                      ? str(d.settings.defaultEggRate)
                      : opt.id === "birds"
                        ? str(d.settings.defaultBirdRate)
                        : "",
                  );
                }
              }}
              className={cn(
                "rounded-xl border px-3 py-2 text-sm font-bold transition-colors",
                item === opt.id
                  ? "border-pine bg-pine text-pine-foreground"
                  : "bg-background text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {item === "birds" ? (
        <Field label="कोणत्या बॅचमधून">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      ) : null}

      {item === "eggs" ? (
        <div className="grid gap-2 rounded-2xl border border-card-line bg-muted/40 p-3">
          <label className="flex items-center justify-between gap-2 text-xs font-bold text-primary">
            <span>ट्रेमध्ये मोजा (1 ट्रे = 30 अंडी)</span>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={countInTrays}
              onChange={(e) => {
                const next = e.target.checked;
                setCountInTrays(next);
                if (!next) setQty(String(effectiveQty || ""));
              }}
            />
          </label>
          {countInTrays ? (
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="ट्रे (30 अंडी)">
                <NumInput value={trays} onChange={setTrays} step="1" autoFocus />
              </Field>
              <Field label="सुटी अंडी">
                <NumInput value={looseEggs} onChange={setLooseEggs} step="1" />
              </Field>
            </div>
          ) : null}
          <div className="text-xs font-semibold text-muted-foreground">
            शिल्लक अंडी: <b className="text-foreground">{fmtNum(eggsAvailable)}</b>
            {countInTrays ? (
              <>
                {" "}
                · एकूण अंडी: <b className="text-primary">{fmtNum(effectiveQty)}</b>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Field label={`संख्या / प्रमाण (${SALE_ITEM_UNITS[item]})`}>
          <NumInput
            value={item === "eggs" && countInTrays ? String(effectiveQty) : qty}
            onChange={(v) => {
              if (item === "eggs" && countInTrays) setCountInTrays(false);
              setQty(v);
            }}
            autoFocus={item !== "eggs" || !countInTrays}
          />
        </Field>
        <Field label="एक दर (₹)">
          <NumInput
            value={rate}
            onChange={(v) => {
              setRateEdited(true);
              setRate(v);
            }}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3 items-end">
        <Field label="आता मिळालेले पैसे (₹)">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
            <NumInput value={paid} onChange={setPaid} />
            <Button
              type="button"
              variant="soft"
              className="h-11 px-2.5"
              onClick={() => setPaid(String(total))}
            >
              पूर्ण
            </Button>
          </div>
        </Field>
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">पैसे कुठे मिळाले?</span>
          <div className="grid grid-cols-3 gap-1">
            {(["रोख", "ऑनलाइन-UPI", "बँक"] as const).map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setPayMode(pm)}
                className={cn(
                  "h-11 rounded-xl border px-1 text-[11px] font-bold transition-colors",
                  payMode === pm
                    ? "border-gold bg-gold text-gold-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {pm === "ऑनलाइन-UPI" ? "UPI" : pm}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-xs font-bold text-tint-green-ink sm:text-sm">
        विक्री बिल: {fmtRupee(total)} · मिळालेले पैसे: {fmtRupee(paidVal)} · उधारी बाकी:{" "}
        <span className={due > 0 ? "text-destructive" : ""}>{fmtRupee(due)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

/** FeedPurchase edit form (kept for editing existing feedPurchases from reports/feed-health) */
function FeedForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.feedPurchases.find((x) => x.id === preset.editId) : undefined;
  const q0 = fromKg(ex?.qtyKg ?? 0);
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [feedType, setFeedType] = useState(ex?.feedType ?? "लेयर खाद्य");
  const [qty, setQty] = useState(q0.value);
  const [unit, setUnit] = useState<FeedUnit>(q0.unit);
  const [rate, setRate] = useState(str(ex?.ratePerKg));
  const [paid, setPaid] = useState(ex ? String(ex.paid ?? ex.total) : "");
  const [supplier, setSupplier] = useState(ex?.supplier ?? preset.supplier ?? "");
  const qtyKg = toKg(n(qty), unit);
  const total = Math.round(qtyKg * n(rate) * 100) / 100;
  const paidVal = paid === "" ? total : Math.min(total, n(paid));
  const due = Math.max(0, total - paidVal);
  return (
    <Shell
      title={ex ? "खाद्य खरेदी संपादित करा" : "खाद्य खरेदी नोंद"}
      desc={`खरेदी केलेले खाद्य शिल्लक साठ्यात जोडले जाते. सध्या: ${fmtKg(feedStock(d))}`}
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (qtyKg <= 0) {
          toast.error("खाद्य किती किलो / ग्रॅम ते भरा");
          return false;
        }
        const rec = { date, feedType, qtyKg, ratePerKg: n(rate), total, paid: paidVal, supplier };
        if (ex) farm.updateFeedPurchase(ex.id, rec);
        else farm.addFeedPurchase(rec);
        toast.success(ex ? "खरेदी अपडेट झाली" : `${fmtKg(qtyKg)} खाद्य साठ्यात जोडले`);
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field label="खाद्य प्रकार">
        <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
          {FEED_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="प्रमाण"
        hint={qtyKg > 0 ? `= ${fmtKg(qtyKg)} · 1 पोते = 50 किलो` : "1 पोते = 50 किलो"}
      >
        <FeedQty value={qty} unit={unit} onValue={setQty} onUnit={setUnit} autoFocus />
      </Field>
      <Field label="दर (₹ / किलो)">
        <NumInput value={rate} onChange={setRate} />
      </Field>
      <div className="rounded-2xl bg-muted p-3 text-sm">
        <div className="flex justify-between">
          <span>एकूण खर्च</span>
          <b>{fmtRupee(total)}</b>
        </div>
        {due > 0 ? (
          <div className="mt-1 flex justify-between text-muted-foreground">
            <span>देणे बाकी</span>
            <b className="text-destructive">{fmtRupee(due)}</b>
          </div>
        ) : null}
      </div>
      <Field label="दिलेली रक्कम (₹)" hint="रिकामे ठेवल्यास पूर्ण रोख मानले जाईल">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <NumInput value={paid} onChange={setPaid} placeholder={String(total)} />
          <Button
            type="button"
            variant="soft"
            className="h-11"
            onClick={() => setPaid(String(total))}
          >
            पूर्ण
          </Button>
        </div>
      </Field>
      <Field label="विक्रेता / दुकान (ऐच्छिक)">
        <input className="field" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
      </Field>
    </Shell>
  );
}

/** 4. "खर्च / खरेदी" form */
const EXPENSE_TYPES = ["खाद्य", "औषध", "लस", "हर्बल", "मजुरी", "वीज", "इतर"] as const;

const EXPENSE_META: Record<
  string,
  {
    nameLabel: string;
    namePlaceholder: string;
    qtyLabel: string;
    qtyPlaceholder: string;
    supplierLabel: string;
    supplierNone: string;
    supplierNew: string;
    supplierPlaceholder: string;
    notePlaceholder: string;
    submitToast: string;
  }
> = {
  खाद्य: {
    nameLabel: "खाद्य प्रकार",
    namePlaceholder: "",
    qtyLabel: "खरेदी केलेले खाद्य (किलो)",
    qtyPlaceholder: "0",
    supplierLabel: "पुरवठादार निवडा",
    supplierNone: "पुरवठादार नाही",
    supplierNew: "+ नवीन पुरवठादार",
    supplierPlaceholder: "उदा. सह्याद्री फीड्स / पाटण अ‍ॅग्रो",
    notePlaceholder: "उदा. पोत्यांची संख्या / पावती क्र.",
    submitToast: "खाद्य खर्च नोंदवला",
  },
  औषध: {
    nameLabel: "औषधाचे नाव / प्रकार",
    namePlaceholder: "उदा. अँटिबायोटिक, व्हिटॅमिन टॉनिक, कॅल्शियम",
    qtyLabel: "नग / प्रमाण",
    qtyPlaceholder: "उदा. 2 बाटल्या / 500 ml",
    supplierLabel: "मेडिकल / दुकान निवडा",
    supplierNone: "मेडिकल / दुकान नाही",
    supplierNew: "+ नवीन मेडिकल / दुकान",
    supplierPlaceholder: "उदा. पशुवैद्यकीय मेडिकल / डॉक्टर",
    notePlaceholder: "उदा. डोस / वापर तपशील / पावती क्र.",
    submitToast: "औषध खर्च नोंदवला",
  },
  लस: {
    nameLabel: "लसीचे नाव",
    namePlaceholder: "उदा. रानीखेत (RD), लासोटा, गंबोरो",
    qtyLabel: "डोस / व्हायल प्रमाण",
    qtyPlaceholder: "उदा. 1000 डोस / 2 व्हायल",
    supplierLabel: "लस पुरवठादार / दुकान",
    supplierNone: "पुरवठादार नाही",
    supplierNew: "+ नवीन पुरवठादार",
    supplierPlaceholder: "उदा. व्हेटरनरी मेडिकल / पशुवैद्यकीय केंद्र",
    notePlaceholder: "उदा. बॅच क्र. / पावती क्र.",
    submitToast: "लस खर्च नोंदवला",
  },
  हर्बल: {
    nameLabel: "हर्बल साहित्याचे नाव",
    namePlaceholder: "उदा. कडुनिंब पावडर, लसूण-आले, हळद, गूळ",
    qtyLabel: "प्रमाण / वजन",
    qtyPlaceholder: "उदा. 2 किलो / 1 लिटर",
    supplierLabel: "दुकान / पुरवठादार निवडा",
    supplierNone: "दुकान नाही",
    supplierNew: "+ नवीन दुकान / पुरवठादार",
    supplierPlaceholder: "उदा. स्थानिक दुकान / आयुर्वेदिक केंद्र",
    notePlaceholder: "उदा. वापर तपशील / पावती क्र.",
    submitToast: "हर्बल खर्च नोंदवला",
  },
  मजुरी: {
    nameLabel: "कामगार / कामाचे नाव",
    namePlaceholder: "उदा. शेड साफसफाई / दैनंदिन मजुरी",
    qtyLabel: "दिवस / कामगार संख्या",
    qtyPlaceholder: "उदा. 2 कामगार / 15 दिवस",
    supplierLabel: "कामगार / कंत्राटदार निवडा",
    supplierNone: "थेट / निवड नाही",
    supplierNew: "+ नवीन कामगार / कंत्राटदार",
    supplierPlaceholder: "उदा. रमेश पवार",
    notePlaceholder: "उदा. आठवडा / महिन्याचा तपशील",
    submitToast: "मजुरी खर्च नोंदवला",
  },
  वीज: {
    nameLabel: "बिल महिना / शेड तपशील",
    namePlaceholder: "उदा. डिसेंबर वीज बिल / शेड क्र. 1",
    qtyLabel: "युनिट / बिल क्र.",
    qtyPlaceholder: "उदा. 240 युनिट / बिल क्र.",
    supplierLabel: "वीज कंपनी / पुरवठादार",
    supplierNone: "महावितरण / थेट बिल",
    supplierNew: "+ नवीन पुरवठादार",
    supplierPlaceholder: "उदा. महावितरण",
    notePlaceholder: "उदा. ग्राहक क्र. / पावती क्र.",
    submitToast: "वीज खर्च नोंदवला",
  },
  इतर: {
    nameLabel: "खर्चाचे नाव / कारण",
    namePlaceholder: "उदा. वाहतूक, शेड दुरुस्ती, तूस / लिटर",
    qtyLabel: "नग / प्रमाण (ऐच्छिक)",
    qtyPlaceholder: "उदा. 10 पोती / 1 फेरी",
    supplierLabel: "पुरवठादार / दुकान निवडा",
    supplierNone: "पुरवठादार नाही",
    supplierNew: "+ नवीन पुरवठादार",
    supplierPlaceholder: "उदा. दुकानाचे / व्यक्तीचे नाव",
    notePlaceholder: "उदा. पावती क्र. / तपशील",
    submitToast: "खर्च नोंदवला",
  },
};

function ExpenseForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? (d.expenses ?? []).find((x) => x.id === preset.editId) : undefined;
  const knownSuppliers = supplierLedgers(d).map((s) => s.supplier);

  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [category, setCategory] = useState<string>(ex?.category ?? EXPENSE_TYPES[0]);
  const [feedType, setFeedType] = useState("लेयर खाद्य");
  const [itemName, setItemName] = useState(ex?.title && ex.title !== ex.category ? ex.title : "");
  const [qtyDetail, setQtyDetail] = useState("");
  const [supplierChoice, setSupplierChoice] = useState(
    ex?.supplier ? (knownSuppliers.includes(ex.supplier) ? ex.supplier : "__new__") : "",
  );
  const [supplierName, setSupplierName] = useState(ex?.supplier ?? preset.supplier ?? "");
  const [amount, setAmount] = useState(str(ex?.amount));
  const [paid, setPaid] = useState(ex ? String(ex.paid) : "");
  const [feedQtyKg, setFeedQtyKg] = useState("");
  const rawExpNote = ex?.note ?? "";
  const matchedExpSource = (["रोख", "बँक"] as const).find(
    (m) => rawExpNote === m || rawExpNote.startsWith(`${m} · `),
  );
  const initialExpNote = matchedExpSource
    ? rawExpNote === matchedExpSource
      ? ""
      : rawExpNote.slice(`${matchedExpSource} · `.length)
    : rawExpNote;
  const [paySource, setPaySource] = useState<"रोख" | "बँक">(matchedExpSource ?? "रोख");
  const [note, setNote] = useState(initialExpNote);

  const isFeed = category === "खाद्य";
  const isMedical = category === "औषध" || category === "लस" || category === "हर्बल";
  const meta = EXPENSE_META[category] ?? EXPENSE_META["इतर"]!;

  const totalAmt = n(amount);
  const paidVal = paid === "" ? totalAmt : Math.min(totalAmt, n(paid));
  const due = Math.max(0, totalAmt - paidVal);
  const finalSupplier =
    supplierChoice === "__new__" ? supplierName.trim() : supplierChoice || supplierName.trim();
  const boughtKg = isFeed ? Math.max(0, n(feedQtyKg)) : 0;
  const rateHint =
    isFeed && boughtKg > 0 && totalAmt > 0
      ? `अंदाजे दर: ${fmtRupee(Math.round((totalAmt / boughtKg) * 100) / 100)} / किलो`
      : "साठ्यात आपोआप जमा होईल";

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    if (nextCategory !== "खाद्य") {
      setFeedQtyKg("");
    }
    setQtyDetail("");
    if (!ex) setItemName("");
  };

  return (
    <Shell
      title={ex ? "खर्च संपादित करा" : "खर्च / खरेदी"}
      desc="खाद्य खरेदी, औषध, लस, मजुरी किंवा इतर खर्च नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (totalAmt <= 0 && boughtKg <= 0) {
          toast.error(isFeed ? "एकूण खर्च किंवा खरेदी केलेले खाद्य भरा" : "एकूण खर्च (₹) भरा");
          return false;
        }
        if (due > 0 && !finalSupplier) {
          toast.error(
            category === "मजुरी"
              ? "उधारी / बाकी असल्यास कामगार किंवा कंत्राटदाराचे नाव भरा"
              : "उधारी असल्यास पुरवठादाराचे नाव भरा",
          );
          return false;
        }

        if (!ex && isFeed && boughtKg > 0) {
          farm.addFeedPurchase({
            date,
            feedType,
            qtyKg: boughtKg,
            ratePerKg: boughtKg > 0 ? Math.round((totalAmt / boughtKg) * 100) / 100 : 0,
            total: totalAmt,
            paid: paidVal,
            supplier: finalSupplier,
          });
          toast.success(`${fmtKg(boughtKg)} खाद्य साठ्यात व खर्चात जोडले`);
          return true;
        }

        const defaultTitle = isFeed ? feedType : category;
        const rec = {
          date,
          category,
          title: itemName.trim() || note.trim() || defaultTitle,
          amount: totalAmt,
          paid: paidVal,
          supplier: finalSupplier,
          note: [paySource, qtyDetail.trim(), note.trim()].filter(Boolean).join(" · "),
        };
        if (ex) farm.updateExpense(ex.id, rec);
        else farm.addExpense(rec);
        toast.success(ex ? "खर्च अपडेट झाला" : meta.submitToast);
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="खर्च प्रकार">
          <select
            className="field"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            {EXPENSE_TYPES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        {isFeed ? (
          <Field label={meta.nameLabel}>
            <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
              {FEED_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <Field label={meta.nameLabel}>
            <input
              className="field"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={meta.namePlaceholder}
            />
          </Field>
        )}
      </div>

      {isMedical ? <VetDisclaimer className="-mt-1" /> : null}

      <Field label={meta.supplierLabel}>
        <select
          className="field"
          value={supplierChoice}
          onChange={(e) => {
            const v = e.target.value;
            setSupplierChoice(v);
            if (v !== "__new__") setSupplierName(v);
          }}
        >
          <option value="">{meta.supplierNone}</option>
          {knownSuppliers.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value="__new__">{meta.supplierNew}</option>
        </select>
      </Field>

      {supplierChoice === "__new__" || due > 0 ? (
        <Field label={category === "मजुरी" ? "कामगार / कंत्राटदाराचे नाव" : "पुरवठादाराचे नाव"}>
          <input
            className="field"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            placeholder={meta.supplierPlaceholder}
          />
        </Field>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Field label="एकूण खर्च (₹)">
          <NumInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <Field
          label="आता दिलेली रक्कम (₹)"
          hint={due > 0 ? `देणे बाकी: ${fmtRupee(due)}` : "रिकामे = पूर्ण दिले"}
        >
          <NumInput value={paid} onChange={setPaid} placeholder={String(totalAmt)} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3 items-end">
        {isFeed ? (
          <Field label={meta.qtyLabel} hint={rateHint}>
            <NumInput value={feedQtyKg} onChange={setFeedQtyKg} placeholder={meta.qtyPlaceholder} />
          </Field>
        ) : (
          <Field label={meta.qtyLabel}>
            <input
              className="field"
              value={qtyDetail}
              onChange={(e) => setQtyDetail(e.target.value)}
              placeholder={meta.qtyPlaceholder}
            />
          </Field>
        )}
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">पैसे कुठून दिले?</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(["रोख", "बँक"] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setPaySource(src)}
                className={cn(
                  "h-11 rounded-xl border text-xs font-bold transition-colors",
                  paySource === src
                    ? "border-pine bg-pine text-pine-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {src}
              </button>
            ))}
          </div>
        </div>
      </div>

      <OptionalNoteField value={note} onChange={setNote} placeholder={meta.notePlaceholder} />
    </Shell>
  );
}

/** 5. "पक्षी" form: काय झाले? + किती पक्षी? -> updates totalBirds automatically */
type BirdEventKind = "नवीन पक्षी आले" | "मरतूक" | "विक्री" | "इतर";
const BIRD_EVENTS: BirdEventKind[] = ["नवीन पक्षी आले", "मरतूक", "विक्री", "इतर"];

function BirdEventForm() {
  const d = useFarm();
  const [date, setDate] = useState(todayStr());
  const [eventKind, setEventKind] = useState<BirdEventKind>("नवीन पक्षी आले");
  const [batchId, setBatchId] = useState(d.batches.length === 1 ? (d.batches[0]?.id ?? "") : "");
  const [count, setCount] = useState("");
  const [mortalityCause, setMortalityCause] = useState<string>(MORTALITY_CAUSES[0]);
  const [note, setNote] = useState("");

  const currentTotal = totalBirds(d);
  const delta = Math.max(0, Math.round(n(count)));
  const previewTotal =
    eventKind === "नवीन पक्षी आले"
      ? currentTotal + delta
      : eventKind === "मरतूक" || eventKind === "विक्री"
        ? Math.max(0, currentTotal - delta)
        : Math.max(0, currentTotal - delta);

  return (
    <Shell
      title="पक्षी"
      desc="पक्षी वाढले, मरतूक झाली किंवा विकले — एकूण पक्षी संख्या आपोआप अपडेट होईल."
      onSubmit={() => {
        if (delta <= 0) {
          toast.error("किती पक्षी ते भरा");
          return false;
        }
        if (eventKind === "नवीन पक्षी आले") {
          const targetBatch = batchId ? d.batches.find((b) => b.id === batchId) : undefined;
          if (targetBatch) {
            farm.updateBatch(targetBatch.id, { birdCount: targetBatch.birdCount + delta });
          } else {
            farm.updateSettings({ looseBirds: (d.settings.looseBirds ?? 0) + delta });
          }
          toast.success(`${fmtNum(delta)} पक्षी एकूण संख्येत जोडले`);
          return true;
        }
        if (eventKind === "मरतूक") {
          farm.addDaily({
            date,
            batchId,
            eggs: 0,
            brokenEggs: 0,
            feedUsedKg: 0,
            mortality: delta,
            mortalityCause,
            note: note.trim() || "पक्षी मरतूक",
          });
          toast.success(`${fmtNum(delta)} मरतूक नोंदवली`);
          return true;
        }
        if (eventKind === "विक्री") {
          farm.addSale({
            date,
            customerId: "",
            item: "birds",
            batchId,
            qty: delta,
            rate: 0,
            total: 0,
            paid: 0,
            note: note.trim() || "पक्षी विक्री",
          });
          toast.success(`${fmtNum(delta)} पक्षी विक्री नोंदवली`);
          return true;
        }
        // इतर: adjust looseBirds if positive or record mortality/adjustment
        if ((d.settings.looseBirds ?? 0) >= delta) {
          farm.updateSettings({ looseBirds: Math.max(0, (d.settings.looseBirds ?? 0) - delta) });
        } else {
          farm.addDaily({
            date,
            batchId,
            eggs: 0,
            brokenEggs: 0,
            feedUsedKg: 0,
            mortality: delta,
            note: note.trim() || "इतर पक्षी नोंद",
          });
        }
        toast.success("पक्षी संख्या अपडेट झाली");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <div className="grid gap-1.5">
        <span className="text-sm font-semibold text-foreground">काय झाले?</span>
        <div className="grid grid-cols-2 gap-2">
          {BIRD_EVENTS.map((ev) => (
            <button
              key={ev}
              type="button"
              onClick={() => setEventKind(ev)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors",
                eventKind === ev
                  ? "border-pine bg-pine text-pine-foreground"
                  : "bg-background text-foreground hover:bg-muted",
              )}
            >
              {ev}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="किती पक्षी?">
          <NumInput value={count} onChange={setCount} step="1" autoFocus />
        </Field>
        <Field label="बॅच (ऐच्छिक)">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      </div>

      {eventKind === "मरतूक" ? (
        <Field label="मृत्यूचे कारण (ऐच्छिक)">
          <select
            className="field"
            value={mortalityCause}
            onChange={(e) => setMortalityCause(e.target.value)}
          >
            {MORTALITY_CAUSES.map((cause) => (
              <option key={cause} value={cause}>
                {cause}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-sm font-bold text-tint-green-ink">
        एकूण पक्षी: <span className="tabular-nums">{fmtNum(currentTotal)}</span> → नोंदीनंतर:{" "}
        <span className="tabular-nums">{fmtNum(previewTotal)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

/** 6. "आरोग्य / लसीकरण" form */
const HEALTH_TYPES = ["लसीकरण", "औषधोपचार", "तपासणी"] as const;
type HealthType = (typeof HEALTH_TYPES)[number];

function VaccineForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.vaccines.find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.dueDate ?? todayStr());
  const [healthType, setHealthType] = useState<HealthType>("लसीकरण");
  const [batchId, setBatchId] = useState(ex?.batchId ?? preset.batchId ?? d.batches[0]?.id ?? "");
  const [name, setName] = useState(ex?.name ?? "");
  const [birdCount, setBirdCount] = useState(
    batchId ? String(Math.max(0, batchBirds(d, batchId))) : String(Math.max(0, totalBirds(d))),
  );
  const [nextDate, setNextDate] = useState("");
  const [doneDate, setDoneDate] = useState(ex?.doneDate ?? "");
  const [note, setNote] = useState(ex?.note ?? "");

  return (
    <Shell
      title={ex ? "आरोग्य / लसीकरण संपादित करा" : "आरोग्य / लसीकरण"}
      desc="लसीकरण, औषधोपचार किंवा तपासणी नोंदवा; पुढील तारीख आजची कामे / आठवणीत जोडली जाईल."
      submitLabel={ex ? UPDATE_LABEL : "नोंद जतन करा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("लस / औषध / तपासणीचे नाव भरा");
          return false;
        }
        const birdsInfo = n(birdCount) > 0 ? `${fmtNum(n(birdCount))} पक्षी` : "";
        const fullNote = [healthType, birdsInfo, note.trim()].filter(Boolean).join(" · ");

        if (ex) {
          farm.updateVaccine(ex.id, {
            batchId,
            name: name.trim(),
            dueDate: nextDate || date,
            doneDate,
            note: fullNote,
          });
          toast.success("आरोग्य नोंद अपडेट झाली");
          return true;
        }

        if (healthType === "लसीकरण") {
          farm.addVaccine({
            batchId,
            name: name.trim(),
            dueDate: nextDate || date,
            doneDate: nextDate ? "" : date,
            note: fullNote,
          });
        } else {
          farm.addTask({
            title: `${healthType}: ${name.trim()}${birdsInfo ? ` (${birdsInfo})` : ""}`,
            dueDate: nextDate || date,
            doneDate: nextDate ? "" : date,
            note: note.trim(),
          });
        }

        toast.success(nextDate ? "नोंद जतन झाली व पुढील आठवण जोडली" : "आरोग्य / लसीकरण नोंद जतन झाली");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <div className="grid gap-1.5">
        <span className="text-sm font-semibold text-foreground">आरोग्य नोंद प्रकार</span>
        <div className="grid grid-cols-3 gap-2">
          {HEALTH_TYPES.map((ht) => (
            <button
              key={ht}
              type="button"
              onClick={() => setHealthType(ht)}
              className={cn(
                "rounded-xl border px-2 py-2 text-xs font-bold transition-colors sm:text-sm",
                healthType === ht
                  ? "border-pine bg-pine text-pine-foreground"
                  : "bg-background text-foreground",
              )}
            >
              {ht}
            </button>
          ))}
        </div>
      </div>

      <Field label="लस / औषध / तपासणीचे नाव">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="उदा. लासोटा बूस्टर / व्हिटॅमिन"
          autoFocus
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="किती पक्षी">
          <NumInput value={birdCount} onChange={setBirdCount} step="1" />
        </Field>
        <Field label="बॅच (ऐच्छिक)">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      </div>

      <Field label="पुढील तारीख (ऐच्छिक)" hint="भरल्यास आजची कामे / आठवणी मध्ये आपोआप जोडली जाईल">
        <input
          className="field"
          type="date"
          value={nextDate}
          onChange={(e) => setNextDate(e.target.value)}
        />
      </Field>

      {ex ? (
        <Field label="दिल्याची तारीख" hint="रिकामे = अजून दिली नाही">
          <input
            className="field"
            type="date"
            value={doneDate}
            onChange={(e) => setDoneDate(e.target.value)}
          />
        </Field>
      ) : null}

      <VetDisclaimer className="-mt-1" />
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function BatchForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.batches.find((x) => x.id === preset.editId) : undefined;
  const [name, setName] = useState(ex?.name ?? "");
  const [breed, setBreed] = useState(ex?.breed ?? "गावरान");
  const [startDate, setStartDate] = useState(ex?.startDate ?? todayStr());
  const [age, setAge] = useState(ex ? String(ex.ageAtStartDays) : "1");
  const [count, setCount] = useState(str(ex?.birdCount));
  const [note, setNote] = useState(ex?.note ?? "");
  const [withSchedule, setWithSchedule] = useState(true);
  const [kind, setKind] = useState<BatchKind>(ex?.kind ?? "meat");
  return (
    <Shell
      title={ex ? "बॅच संपादित करा" : "नवीन बॅच"}
      desc={
        ex
          ? "बॅचची माहिती बदला. पक्षी संख्या आपोआप अपडेट होईल."
          : "नवीन पक्षी आल्यावर बॅच जोडा. एकूण पक्षी आपोआप वाढतील."
      }
      submitLabel={ex ? UPDATE_LABEL : "नोंद जतन करा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("बॅचचे नाव भरा");
          return false;
        }
        if (n(count) <= 0) {
          toast.error("पक्ष्यांची संख्या भरा");
          return false;
        }
        const rec = {
          name: name.trim(),
          breed,
          startDate,
          ageAtStartDays: Math.max(0, Math.round(n(age))),
          birdCount: Math.round(n(count)),
          note,
          kind,
        };
        if (ex) {
          farm.updateBatch(ex.id, rec);
          toast.success("बॅच अपडेट झाली");
        } else {
          farm.addBatch(rec, withSchedule);
          toast.success(withSchedule ? "बॅच आणि लसीकरण वेळापत्रक जोडले" : "बॅच जोडली");
        }
        return true;
      }}
    >
      <QuickDateField label="आल्याची तारीख" value={startDate} onChange={setStartDate} />
      <Field label="बॅचचे नाव">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="उदा. बॅच 1 - शेड A"
          autoFocus
        />
      </Field>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="बॅचचा प्रकार">
        {(["meat", "egg"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={cn(
              "rounded-xl border px-2 py-2.5 text-sm font-semibold",
              kind === k
                ? "border-primary bg-tint-green text-primary"
                : "bg-background text-muted-foreground",
            )}
          >
            {BATCH_KIND_LABELS[k]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="जात">
          <select className="field" value={breed} onChange={(e) => setBreed(e.target.value)}>
            {Array.from(
              new Set(["गावरान", "सोनाली", "सातपुडा", "कावेरी", "कडकनाथ", "इतर", breed]),
            ).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="पक्षी संख्या">
          <NumInput value={count} onChange={setCount} step="1" />
        </Field>
        <Field label="पिल्लांचे वय (दिवस)">
          <NumInput value={age} onChange={setAge} step="1" />
        </Field>
      </div>
      {ex ? null : (
        <label className="flex items-start gap-3 rounded-2xl bg-tint-green p-3">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-primary"
            checked={withSchedule}
            onChange={(e) => setWithSchedule(e.target.checked)}
          />
          <span className="text-sm">
            <b className="text-primary">लसीकरण आठवण जोडा</b>
            <span className="block text-muted-foreground">
              पिल्लांच्या वयानुसार लसीकरणाच्या तारखा आपोआप "आजची कामे" मध्ये जोडल्या जातील.
            </span>
            {withSchedule ? (
              <span className="mt-1.5 block text-xs text-primary/90">
                पुढील लसी:{" "}
                {scheduleForBatch(startDate, Math.max(0, Math.round(n(age))))
                  .slice(0, 2)
                  .map((s) => `${s.name} (${formatDate(s.dueDate)})`)
                  .join(" · ") || "—"}
              </span>
            ) : null}
          </span>
        </label>
      )}
      {!ex && withSchedule ? <VetDisclaimer className="-mt-2" /> : null}
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function CustomerForm() {
  const d = useFarm();
  const { preset, open } = useForms();
  const ex = preset.editId ? d.customers.find((x) => x.id === preset.editId) : undefined;
  const [name, setName] = useState(ex?.name ?? "");
  const [phone, setPhone] = useState(ex?.phone ?? "");
  const [village, setVillage] = useState(ex?.village ?? "");
  return (
    <Shell
      title={ex ? "ग्राहक संपादित करा" : "नवीन ग्राहक"}
      desc="ग्राहक जोडल्यावर त्यांची उधारी आणि जमा रक्कम वेगळी दिसेल."
      submitLabel={ex ? UPDATE_LABEL : "नोंद जतन करा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("ग्राहकाचे नाव भरा");
          return false;
        }
        const rec = { name: name.trim(), phone: phone.trim(), village: village.trim() };
        if (ex) {
          farm.updateCustomer(ex.id, rec);
          toast.success("ग्राहक अपडेट झाला");
          return true;
        }
        const id = farm.addCustomer(rec);
        toast.success("ग्राहक जोडला");
        if (preset.customerId === "__return_sale") {
          open("sale", { customerId: id });
          return false;
        }
        return true;
      }}
    >
      <Field label="नाव">
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="मोबाईल">
          <input
            className="field"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>
        <Field label="गाव">
          <input className="field" value={village} onChange={(e) => setVillage(e.target.value)} />
        </Field>
      </div>
    </Shell>
  );
}

function PaymentForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.payments.find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [customerId, setCustomerId] = useState(ex?.customerId ?? preset.customerId ?? "");
  const [amount, setAmount] = useState(str(ex?.amount));
  const [note, setNote] = useState(ex?.note ?? "");
  const balance = customerId ? customerBalance(d, customerId) : 0;
  return (
    <Shell
      title={ex ? "जमा रक्कम संपादित करा" : "उधारी वसुली"}
      desc="ग्राहकाने उधारी फेडली की इथे नोंद करा. येणे बाकी आपोआप कमी होईल."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!customerId) {
          toast.error("ग्राहक निवडा");
          return false;
        }
        if (n(amount) <= 0) {
          toast.error("रक्कम भरा");
          return false;
        }
        const rec = { date, customerId, amount: n(amount), note };
        if (ex) farm.updatePayment(ex.id, rec);
        else farm.addPayment(rec);
        toast.success(ex ? "जमा रक्कम अपडेट झाली" : `${fmtRupee(n(amount))} जमा झाले`);
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field label="ग्राहक" {...(customerId ? { hint: `बाकी: ${fmtRupee(balance)}` } : {})}>
        <select
          className="field"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
        >
          <option value="">ग्राहक निवडा</option>
          {d.customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {fmtRupee(customerBalance(d, c.id))}
            </option>
          ))}
        </select>
      </Field>
      <Field label="रक्कम (₹)">
        <NumInput value={amount} onChange={setAmount} autoFocus />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. फोन पे" />
    </Shell>
  );
}

function OwnerForm() {
  const d = useFarm();
  const [ownerName, setOwnerName] = useState(d.settings.ownerName);
  const [phone, setPhone] = useState(d.settings.phone);
  const [upiId, setUpiId] = useState(d.settings.upiId);
  return (
    <Shell
      title="मालकाची माहिती"
      desc="बॅनरवर दिसणारे मालकाचे नाव आणि मोबाईल नंबर."
      submitLabel="नोंद जतन करा"
      onSubmit={() => {
        farm.updateSettings({
          ownerName: ownerName.trim(),
          phone: phone.trim(),
          upiId: upiId.trim(),
        });
        toast.success("माहिती जतन झाली");
        return true;
      }}
    >
      <Field label="मालकाचे नाव">
        <input
          className="field"
          value={ownerName}
          onChange={(e) => setOwnerName(e.target.value)}
          placeholder="उदा. श्री. गणेश पाटील"
          autoFocus
        />
      </Field>
      <Field label="मो. नं.">
        <input
          className="field"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Field>
      <Field label="UPI ID">
        <input
          className="field"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
          placeholder="name@okaxis"
        />
      </Field>
    </Shell>
  );
}

function WeightForm() {
  const d = useFarm();
  const { preset } = useForms();
  const [batchId, setBatchId] = useState(preset.batchId ?? d.batches[0]?.id ?? "");
  const b = d.batches.find((x) => x.id === batchId);
  const editIndex = preset.editId === undefined ? undefined : Number(preset.editId);
  const existing = editIndex === undefined ? undefined : b?.weights?.[editIndex];
  const [date, setDate] = useState(existing?.date ?? todayStr());
  const [g, setG] = useState(existing ? String(existing.g) : "");
  const [feed, setFeed] = useState("");
  const [unit, setUnit] = useState<FeedUnit>("kg");
  const [note, setNote] = useState("");
  return (
    <Shell
      title={existing ? "वजन नोंद संपादित करा" : "वजन / खाद्य (बॅच)"}
      submitLabel={existing ? UPDATE_LABEL : "नोंद जतन करा"}
      desc={b ? `${b.name} · पक्ष्याचे सरासरी वजन व बॅचचे खाद्य` : "बॅच निवडा आणि वजन किंवा खाद्य नोंदवा"}
      onSubmit={() => {
        if (!b) {
          toast.error("आधी बॅच जोडा / निवडा");
          return false;
        }
        const feedKg = toKg(n(feed), unit);
        if (n(g) <= 0 && feedKg <= 0) {
          toast.error("वजन किंवा खाद्य भरा");
          return false;
        }
        if (n(g) > 0) {
          const record = { date, g: Math.round(n(g)) };
          const weights = (
            existing
              ? (b.weights ?? []).map((w, i) => (i === editIndex ? record : w))
              : [...(b.weights ?? []), record]
          ).sort((x, y) => x.date.localeCompare(y.date));
          const latest = weights.at(-1);
          if (latest) farm.updateBatch(b.id, { weights, avgWeightG: latest.g });
        }
        if (!existing && feedKg > 0) {
          farm.addDaily({
            date,
            batchId: b.id,
            eggs: 0,
            brokenEggs: 0,
            feedUsedKg: feedKg,
            mortality: 0,
            note: note.trim() || "बॅच खाद्य नोंद",
          });
        }
        toast.success("बॅच वजन / खाद्य जतन झाले");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      {!preset.batchId ? (
        <Field label="बॅच">
          <BatchSelect value={batchId} onChange={setBatchId} allowNone={false} />
        </Field>
      ) : null}
      <Field label="सरासरी वजन (ग्रॅम)">
        <NumInput value={g} onChange={setG} step="1" autoFocus />
      </Field>
      {!existing ? (
        <Field label="वापरलेले खाद्य (ऐच्छिक)">
          <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
        </Field>
      ) : null}
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function SupplierPaymentForm() {
  const d = useFarm();
  const { preset } = useForms();
  const suppliers = supplierLedgers(d);
  const ex = preset.editId ? (d.supplierPayments ?? []).find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [supplier, setSupplier] = useState(ex?.supplier ?? preset.supplier ?? suppliers[0]?.supplier ?? "");
  const [amount, setAmount] = useState(ex ? String(ex.amount) : "");
  const [note, setNote] = useState(ex?.note ?? "");
  const currentDue = suppliers.find((s) => s.supplier === supplier.trim())?.due;

  return (
    <Shell
      title={ex ? "पुरवठादार पेमेंट संपादित करा" : "पुरवठादार पेमेंट"}
      desc="पुरवठादाराला दिलेली उधारीची रक्कम नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!supplier.trim() || n(amount) <= 0) {
          toast.error("पुरवठादाराचे नाव आणि रक्कम भरा");
          return false;
        }
        const rec = {
          date,
          supplier: supplier.trim(),
          amount: n(amount),
          note: note.trim(),
        };
        if (ex) {
          farm.updateSupplierPayment(ex.id, rec);
          toast.success("पेमेंट नोंद अद्ययावत केली");
        } else {
          farm.addSupplierPayment(rec);
          toast.success("पुरवठादार देणे नोंदवले");
        }
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field label="पुरवठादार" {...(currentDue ? { hint: `देणे बाकी: ${fmtRupee(currentDue)}` } : {})}>
        <input
          className="field"
          list="supplier-list"
          value={supplier}
          onChange={(e) => setSupplier(e.target.value)}
          required
          autoFocus
        />
        <datalist id="supplier-list">
          {suppliers.map((s) => (
            <option key={s.supplier} value={s.supplier} />
          ))}
        </datalist>
      </Field>
      <Field label="दिलेली रक्कम (₹)">
        <NumInput value={amount} onChange={setAmount} />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function TaskForm() {
  const { preset } = useForms();
  const d = useFarm();
  const ex = preset.editId ? (d.tasks ?? []).find((x) => x.id === preset.editId) : undefined;
  const [title, setTitle] = useState(ex?.title ?? "");
  const [dueDate, setDueDate] = useState(ex?.dueDate ?? todayStr());
  const [note, setNote] = useState(ex?.note ?? "");

  return (
    <Shell
      title={ex ? "काम संपादित करा" : "नवीन काम जोडा"}
      desc="आजची कामे यादीत दिसणारे काम."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!title.trim()) {
          toast.error("कामाचे नाव भरा");
          return false;
        }
        const rec = {
          title: title.trim(),
          dueDate,
          doneDate: ex?.doneDate ?? "",
          note: note.trim(),
        };
        if (ex) farm.updateTask(ex.id, rec);
        else farm.addTask(rec);
        toast.success("काम जतन झाले");
        return true;
      }}
    >
      <QuickDateField value={dueDate} onChange={setDueDate} />
      <Field label="कामाचे नाव">
        <input
          className="field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="उदा. पाण्याची भांडी स्वच्छ करा"
          autoFocus
        />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function CashBankForm() {
  const [kind, setKind] = useState<"in" | "out">("in");
  const [mode, setMode] = useState<"रोख" | "बँक / UPI">("रोख");
  const [date, setDate] = useState(todayStr());
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  return (
    <Shell
      title="रोख / बँक"
      desc="रोख किंवा बँक / UPI द्वारे आलेली किंवा खर्च झालेली रक्कम नोंदवा."
      onSubmit={() => {
        const amt = n(amount);
        if (amt <= 0) {
          toast.error("रक्कम भरा");
          return false;
        }
        const summary = [mode, note.trim()].filter(Boolean).join(" · ");
        if (kind === "in") {
          farm.addSale({
            date,
            customerId: "",
            item: "other",
            batchId: "",
            qty: 1,
            rate: amt,
            total: amt,
            paid: amt,
            note: summary,
          });
        } else {
          farm.addExpense({
            date,
            category: mode,
            title: note.trim() || `${mode} व्यवहार`,
            amount: amt,
            paid: amt,
            supplier: "",
            note: mode,
          });
        }
        toast.success("रोख / बँक नोंद जतन झाली");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { id: "in", label: "रोख / बँक जमा" },
            { id: "out", label: "रोख / बँक खर्च" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setKind(opt.id)}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors",
              kind === opt.id
                ? "border-pine bg-pine text-pine-foreground"
                : "bg-background text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(["रोख", "बँक / UPI"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
              mode === m
                ? "border-gold bg-gold text-gold-foreground"
                : "bg-background text-muted-foreground",
            )}
          >
            {m}
          </button>
        ))}
      </div>
      <Field label="रक्कम (₹)">
        <NumInput value={amount} onChange={setAmount} autoFocus />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. बँक जमा / फोनपे" />
    </Shell>
  );
}

function HatchForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.hatches.find((x) => x.id === preset.editId) : undefined;
  const [setDate, setSetDate] = useState(ex?.setDate ?? todayStr());
  const [eggsSet, setEggsSet] = useState(str(ex?.eggsSet));
  const [hatched, setHatched] = useState(ex ? String(ex.hatched) : "");
  const [externalEggs, setExternalEggs] = useState(Boolean(ex?.externalEggs));
  const [completed, setCompleted] = useState(ex?.status === "completed");
  const [note, setNote] = useState(ex?.note ?? "");

  return (
    <Shell
      title={ex ? "हॅचरी नोंद संपादित करा" : "हॅचरी नोंद"}
      desc="इनक्युबेटरमध्ये ठेवलेली अंडी आणि उबवलेली पिल्ले नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        const eggs = Math.round(n(eggsSet));
        if (eggs <= 0) {
          toast.error("ठेवलेली अंडी संख्या भरा");
          return false;
        }
        const chicks = Math.min(Math.round(n(hatched)), eggs);
        const rec = {
          setDate,
          eggsSet: eggs,
          hatched: chicks,
          note: note.trim(),
          externalEggs,
          status: (completed || chicks > 0 ? "completed" : "active") as "active" | "completed",
        };
        if (ex) {
          farm.updateHatch(ex.id, rec);
          toast.success("हॅचरी नोंद अपडेट झाली");
        } else {
          farm.addHatch(rec);
          toast.success("हॅचरी नोंद जतन झाली");
        }
        return true;
      }}
    >
      <QuickDateField label="अंडी ठेवल्याची तारीख" value={setDate} onChange={setSetDate} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="ठेवलेली अंडी">
          <NumInput value={eggsSet} onChange={setEggsSet} step="1" autoFocus />
        </Field>
        <Field label="निघालेली पिल्ले">
          <NumInput value={hatched} onChange={setHatched} step="1" />
        </Field>
      </div>
      <div className="grid gap-2 rounded-xl border bg-muted/40 p-2.5 text-xs font-semibold">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={externalEggs}
            onChange={(e) => setExternalEggs(e.target.checked)}
          />
          <span>बाहेरून आणलेली अंडी (फार्मच्या अंडी साठ्यातून वजा करू नका)</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={completed}
            onChange={(e) => setCompleted(e.target.checked)}
          />
          <span>उबवणी पूर्ण झाली (0 पिल्ले निघाली तरी बंद करा)</span>
        </label>
      </div>
      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. इनक्युबेटर बॅच 1" />
    </Shell>
  );
}

/** Self-transfer between Cash and Bank/UPI (changes available balances without changing profit). */
function TransferForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? (d.transfers ?? []).find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [direction, setDirection] = useState<"cash_to_bank" | "bank_to_cash">(
    ex?.direction ?? "cash_to_bank",
  );
  const [amount, setAmount] = useState(str(ex?.amount));
  const [note, setNote] = useState(ex?.note ?? "");

  return (
    <Shell
      title={ex ? "पैसे हस्तांतरण संपादित करा" : "स्वतःचे पैसे हस्तांतरण"}
      desc="रोख व बँक/UPI मधील स्वतःचे पैसे हस्तांतरण. यामुळे नफा बदलत नाही, फक्त उपलब्ध शिल्लक अद्ययावत होते."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        const amt = n(amount);
        if (amt <= 0) {
          toast.error("हस्तांतरण रक्कम भरा");
          return false;
        }
        const rec = { date, direction, amount: amt, note: note.trim() };
        if (ex) farm.updateTransfer(ex.id, rec);
        else farm.addTransfer(rec);
        toast.success(ex ? "हस्तांतरण अपडेट झाले" : "हस्तांतरण नोंद जतन झाली");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field label="कोठून कोठे?">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDirection("cash_to_bank")}
            className={cn(
              "h-11 rounded-xl border px-2 text-xs font-bold transition-colors",
              direction === "cash_to_bank"
                ? "border-gold bg-gold text-gold-foreground"
                : "bg-background text-muted-foreground",
            )}
          >
            रोख → बँक / UPI
          </button>
          <button
            type="button"
            onClick={() => setDirection("bank_to_cash")}
            className={cn(
              "h-11 rounded-xl border px-2 text-xs font-bold transition-colors",
              direction === "bank_to_cash"
                ? "border-gold bg-gold text-gold-foreground"
                : "bg-background text-muted-foreground",
            )}
          >
            बँक / UPI → रोख
          </button>
        </div>
      </Field>
      <Field label="रक्कम (₹)">
        <NumInput value={amount} onChange={setAmount} autoFocus />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. बँकेत जमा केले / ATM मधून काढले" />
    </Shell>
  );
}

const FORMS: Record<FormKind, () => ReactNode> = {
  weight: WeightForm,
  loose: BirdEventForm,
  daily: DailyForm,
  eggsFeed: EggsFeedForm,
  sale: SaleForm,
  feed: FeedForm,
  expense: ExpenseForm,
  supplierPayment: SupplierPaymentForm,
  task: TaskForm,
  batch: BatchForm,
  customer: CustomerForm,
  payment: PaymentForm,
  vaccine: VaccineForm,
  owner: OwnerForm,
  cash: CashBankForm,
  hatch: HatchForm,
  transfer: TransferForm,
};

type EntryCardItem = {
  kind: FormKind;
  label: string;
  icon: typeof Egg;
  tone: string;
};

const ALL_ENTRY_CARDS: EntryCardItem[] = [
  // Row 1
  { kind: "daily", label: "रोजची नोंद", icon: Egg, tone: "bg-tint-amber text-tint-amber-ink" },
  { kind: "eggsFeed", label: "अंडी / खाद्य", icon: Wheat, tone: "bg-tint-sky text-tint-sky-ink" },
  { kind: "sale", label: "विक्री", icon: ShoppingCart, tone: "bg-tint-green text-tint-green-ink" },
  // Row 2
  { kind: "expense", label: "खर्च", icon: Receipt, tone: "bg-tint-rose text-tint-rose-ink" },
  { kind: "loose", label: "पक्षी", icon: Bird, tone: "bg-tint-green text-tint-green-ink" },
  { kind: "vaccine", label: "आरोग्य / लस", icon: Syringe, tone: "bg-tint-rose text-tint-rose-ink" },
  // Row 3
  {
    kind: "payment",
    label: "उधारी वसुली",
    icon: HandCoins,
    tone: "bg-tint-lilac text-tint-lilac-ink",
  },
  {
    kind: "cash",
    label: "रोख / बँक",
    icon: Banknote,
    tone: "bg-tint-green text-tint-green-ink",
  },
  {
    kind: "supplierPayment",
    label: "पुरवठादार पेमेंट",
    icon: Wallet,
    tone: "bg-tint-amber text-tint-amber-ink",
  },
  // Row 4
  {
    kind: "customer",
    label: "नवीन ग्राहक",
    icon: UserPlus,
    tone: "bg-tint-sky text-tint-sky-ink",
  },
  {
    kind: "weight",
    label: "वजन / खाद्य (बॅच)",
    icon: Scale,
    tone: "bg-tint-amber text-tint-amber-ink",
  },
  {
    kind: "batch",
    label: "नवीन बॅच",
    icon: Layers,
    tone: "bg-tint-green text-tint-green-ink",
  },
  // Row 5
  {
    kind: "hatch",
    label: "हॅचरी नोंद",
    icon: FlaskConical,
    tone: "bg-tint-amber text-tint-amber-ink",
  },
  {
    kind: "transfer",
    label: "स्वतःचे पैसे हस्तांतरण",
    icon: ArrowLeftRight,
    tone: "bg-tint-sky text-tint-sky-ink",
  },
];

/** All entry popups, mounted once in the root layout. Closed dialogs unmount, so fields start empty. */
export function FarmDialogs() {
  const { kind, preset, close, allEntriesOpen, closeAllEntries, open } = useForms();
  const { unlocked } = useUpgradePrompt();
  const Form = kind ? FORMS[kind] : null;
  return (
    <>
      <Dialog open={allEntriesOpen} onOpenChange={(o) => !o && closeAllEntries()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-xl font-extrabold text-primary">
              सर्व नोंदी
            </DialogTitle>
            <DialogDescription>
              {unlocked
                ? "नोंद भरण्यासाठी खालीलपैकी पर्याय निवडा."
                : "साध्या नोंदी मोफत आहेत. कुलूप असलेल्या नोंदी PRO प्लॅनमध्ये उपलब्ध आहेत."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-2.5">
            {ALL_ENTRY_CARDS.map((card) => {
              const Icon = card.icon;
              const locked = !unlocked && isFormProOnly(card.kind);
              return (
                <button
                  key={`${card.kind}-${card.label}`}
                  type="button"
                  onClick={() => open(card.kind)}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-3 text-center transition-transform active:scale-[0.97]",
                    locked
                      ? "border-gold/50 bg-tint-amber/20 hover:bg-tint-amber/35"
                      : "border-card-line bg-background hover:border-primary/40 hover:bg-muted/50",
                  )}
                >
                  {locked ? (
                    <span
                      aria-label="PRO सुविधा"
                      className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-pine text-gold"
                    >
                      <Lock className="size-3" />
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "grid size-10 place-items-center rounded-xl",
                      locked ? "opacity-75" : "",
                      card.tone,
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
                    {card.label}
                  </span>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={kind !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          {Form ? (
            <Form
              key={`${kind}-${preset.editId ?? "new"}-${preset.customerId ?? ""}-${preset.batchId ?? ""}`}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
