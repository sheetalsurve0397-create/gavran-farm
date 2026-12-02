import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { batchBirds, customerBalance, eggStock, feedStock } from "@/lib/farm/calc";
import { todayStr } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee, fromKg, toKg, type FeedUnit } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { BATCH_KIND_LABELS, type BatchKind, SALE_ITEM_LABELS, SALE_ITEM_UNITS, type SaleItem } from "@/lib/farm/types";
import { cn } from "@/lib/utils";
import { useForms, type FormKind } from "./forms-context";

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

function NumInput(props: { value: string; onChange: (v: string) => void; placeholder?: string; step?: string; autoFocus?: boolean }) {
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
function FeedQty({ value, unit, onValue, onUnit, autoFocus }: { value: string; unit: FeedUnit; onValue: (v: string) => void; onUnit: (u: FeedUnit) => void; autoFocus?: boolean }) {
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
  return <input className="field" type="date" value={value} onChange={(e) => onChange(e.target.value)} required />;
}

function Shell({ title, desc, children, onSubmit, submitLabel = "नोंद जतन करा" }: {
  title: string;
  desc: string;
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
        <DialogTitle className="font-display text-xl text-primary">{title}</DialogTitle>
        <DialogDescription>{desc}</DialogDescription>
      </DialogHeader>
      <form onSubmit={handle} className="grid gap-4">
        {children}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button type="button" variant="soft" size="xl" onClick={close}>
            रद्द करा
          </Button>
          <Button type="submit" size="xl">
            {submitLabel}
          </Button>
        </div>
      </form>
    </>
  );
}

function BatchSelect({ value, onChange, allowNone = true }: { value: string; onChange: (v: string) => void; allowNone?: boolean }) {
  const d = useFarm();
  return (
    <select className="field" value={value} onChange={(e) => onChange(e.target.value)} required={!allowNone}>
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

function DailyForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.daily.find((x) => x.id === preset.editId) : undefined;
  const feed0 = fromKg(ex?.feedUsedKg ?? 0);
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [batchId, setBatchId] = useState(ex ? ex.batchId : preset.batchId ? preset.batchId : d.batches.length === 1 ? (d.batches[0]?.id ?? "") : "");
  const [eggs, setEggs] = useState(str(ex?.eggs));
  const [broken, setBroken] = useState(str(ex?.brokenEggs));
  const [feed, setFeed] = useState(feed0.value);
  const [unit, setUnit] = useState<FeedUnit>(feed0.unit);
  const [mortality, setMortality] = useState(str(ex?.mortality));
  const [note, setNote] = useState(ex?.note ?? "");
  return (
    <Shell
      title={ex ? "अंडी / खाद्य नोंद संपादित करा" : "अंडी / खाद्य नोंद"}
      desc={`अंडी, फुटलेली अंडी, वापरलेले खाद्य आणि मृत पक्षी. खाद्य शिल्लक: ${fmtKg(feedStock(d))}`}
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!eggs && !broken && !feed && !mortality) {
          toast.error("किमान एक आकडा भरा");
          return false;
        }
        if (n(broken) > n(eggs)) {
          toast.error("फुटलेली अंडी एकूण अंड्यांपेक्षा जास्त असू शकत नाहीत");
          return false;
        }
        const rec = { date, batchId, eggs: n(eggs), brokenEggs: n(broken), feedUsedKg: toKg(n(feed), unit), mortality: n(mortality), note };
        if (ex) farm.updateDaily(ex.id, rec);
        else farm.addDaily(rec);
        toast.success(ex ? "नोंद अपडेट झाली" : "रोजची नोंद जतन झाली");
        return true;
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="तारीख"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="बॅच"><BatchSelect value={batchId} onChange={setBatchId} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="एकूण अंडी"><NumInput value={eggs} onChange={setEggs} step="1" autoFocus /></Field>
        <Field label="फुटलेली अंडी (Broken)"><NumInput value={broken} onChange={setBroken} step="1" /></Field>
      </div>
      {n(eggs) > 0 ? (
        <p className="-mt-2 text-xs text-muted-foreground">चांगली अंडी: <b className="text-foreground">{fmtNum(Math.max(0, n(eggs) - n(broken)))}</b></p>
      ) : null}
      <Field label="खाद्य वापर" {...(n(feed) > 0 ? { hint: `= ${fmtKg(toKg(n(feed), unit))}` } : {})}>
        <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
      </Field>
      <Field label="मृत पक्षी"><NumInput value={mortality} onChange={setMortality} step="1" /></Field>
      <Field label="टीप (ऐच्छिक)">
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="उदा. पाणी बदलले" />
      </Field>
    </Shell>
  );
}

function SaleForm() {
  const d = useFarm();
  const { preset, open } = useForms();
  const ex = preset.editId ? d.sales.find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [customerId, setCustomerId] = useState(ex?.customerId ?? preset.customerId ?? "");
  const [item, setItem] = useState<SaleItem>(ex?.item ?? "eggs");
  const [batchId, setBatchId] = useState(ex?.batchId ?? "");
  const [qty, setQty] = useState(str(ex?.qty));
  const [rate, setRate] = useState(str(ex?.rate));
  const [paid, setPaid] = useState(str(ex?.paid));
  const [note, setNote] = useState(ex?.note ?? "");
  const total = Math.round(n(qty) * n(rate) * 100) / 100;
  const due = Math.max(0, total - n(paid));
  // When editing, this sale's own eggs are still available to it
  const eggsAvailable = eggStock(d) + (ex && ex.item === "eggs" ? ex.qty : 0);
  const stockHint =
    item === "eggs" ? `शिल्लक अंडी: ${fmtNum(eggsAvailable)}` : item === "birds" && batchId ? `बॅचमध्ये पक्षी: ${fmtNum(batchBirds(d, batchId))}` : undefined;
  return (
    <Shell
      title={ex ? "विक्री संपादित करा" : "विक्री नोंद"}
      desc="विक्री आणि उधारी एकाच ठिकाणी. बाकी रक्कम ग्राहकाच्या खात्यावर जाते."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (n(qty) <= 0) {
          toast.error("नग / प्रमाण भरा");
          return false;
        }
        if (n(paid) > total) {
          toast.error("जमा रक्कम एकूण रकमेपेक्षा जास्त आहे");
          return false;
        }
        if (due > 0 && !customerId) {
          toast.error("उधारीसाठी ग्राहक निवडा");
          return false;
        }
        if (item === "eggs" && n(qty) > eggsAvailable) {
          toast.error(`शिल्लक अंडी फक्त ${fmtNum(eggsAvailable)} आहेत`);
          return false;
        }
        const rec = { date, customerId, item, batchId: item === "birds" ? batchId : "", qty: n(qty), rate: n(rate), total, paid: n(paid), note };
        if (ex) farm.updateSale(ex.id, rec);
        else farm.addSale(rec);
        toast.success(ex ? "विक्री अपडेट झाली" : due > 0 ? `विक्री जतन झाली · ${fmtRupee(due)} उधारी` : "विक्री जतन झाली");
        return true;
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="तारीख"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="माल">
          <select className="field" value={item} onChange={(e) => setItem(e.target.value as SaleItem)}>
            {(Object.keys(SALE_ITEM_LABELS) as SaleItem[]).map((k) => (
              <option key={k} value={k}>{SALE_ITEM_LABELS[k]}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="ग्राहक">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <select className="field" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">रोख ग्राहक (नाव नाही)</option>
            {d.customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {ex ? null : (
            <Button type="button" variant="soft" className="h-11" onClick={() => open("customer", { customerId: "__return_sale" })}>
              + नवीन
            </Button>
          )}
        </div>
      </Field>
      {item === "birds" ? (
        <Field label="कोणत्या बॅचमधून"><BatchSelect value={batchId} onChange={setBatchId} /></Field>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Field label={`प्रमाण (${SALE_ITEM_UNITS[item]})`} {...(stockHint ? { hint: stockHint } : {})}>
          <NumInput value={qty} onChange={setQty} autoFocus />
        </Field>
        <Field label="दर (₹)"><NumInput value={rate} onChange={setRate} /></Field>
      </div>
      <div className="rounded-2xl bg-muted p-3 text-sm">
        <div className="flex justify-between"><span>एकूण रक्कम</span><b>{fmtRupee(total)}</b></div>
        <div className="mt-1 flex justify-between text-muted-foreground"><span>बाकी (उधारी)</span><b className="text-destructive">{fmtRupee(due)}</b></div>
      </div>
      <Field label="आता मिळालेली रक्कम (₹)">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <NumInput value={paid} onChange={setPaid} />
          <Button type="button" variant="soft" className="h-11" onClick={() => setPaid(String(total))}>पूर्ण</Button>
        </div>
      </Field>
      <Field label="टीप (ऐच्छिक)">
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
    </Shell>
  );
}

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
  const [supplier, setSupplier] = useState(ex?.supplier ?? "");
  const qtyKg = toKg(n(qty), unit);
  const total = Math.round(qtyKg * n(rate) * 100) / 100;
  return (
    <Shell
      title={ex ? "खाद्य खरेदी संपादित करा" : "खाद्य खरेदी"}
      desc={`खरेदी केलेले खाद्य शिल्लक साठ्यात जोडले जाते. सध्या: ${fmtKg(feedStock(d))}`}
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (qtyKg <= 0) {
          toast.error("खाद्य किती किलो / ग्रॅम ते भरा");
          return false;
        }
        const rec = { date, feedType, qtyKg, ratePerKg: n(rate), total, supplier };
        if (ex) farm.updateFeedPurchase(ex.id, rec);
        else farm.addFeedPurchase(rec);
        toast.success(ex ? "खरेदी अपडेट झाली" : `${fmtKg(qtyKg)} खाद्य साठ्यात जोडले`);
        return true;
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="तारीख"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="खाद्य प्रकार">
          <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
            {["लेयर खाद्य", "ग्रोवर खाद्य", "चिक स्टार्टर", "मका", "भरड", "इतर"].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="प्रमाण" hint={qtyKg > 0 ? `= ${fmtKg(qtyKg)} · १ पोते = ५० किलो` : "१ पोते = ५० किलो"}>
        <FeedQty value={qty} unit={unit} onValue={setQty} onUnit={setUnit} autoFocus />
      </Field>
      <Field label="दर (₹ / किलो)"><NumInput value={rate} onChange={setRate} /></Field>
      <div className="flex justify-between rounded-2xl bg-muted p-3 text-sm"><span>एकूण खर्च</span><b>{fmtRupee(total)}</b></div>
      <Field label="विक्रेता / दुकान (ऐच्छिक)">
        <input className="field" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
      </Field>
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
      desc={ex ? "बॅचची माहिती बदला. पक्षी संख्या आपोआप अपडेट होईल." : "नवीन पक्षी आल्यावर बॅच जोडा. एकूण पक्षी आपोआप वाढतील."}
      submitLabel={ex ? UPDATE_LABEL : "बॅच जोडा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("बॅचचे नाव भरा");
          return false;
        }
        if (n(count) <= 0) {
          toast.error("पक्ष्यांची संख्या भरा");
          return false;
        }
        const rec = { name: name.trim(), breed, startDate, ageAtStartDays: Math.max(0, Math.round(n(age))), birdCount: Math.round(n(count)), note, kind };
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
      <Field label="बॅचचे नाव">
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="उदा. बॅच १ - शेड A" autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="बॅचचा प्रकार">
        {(["meat", "egg"] as const).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
            className={cn("rounded-xl border px-2 py-2.5 text-sm font-semibold", kind === k ? "border-primary bg-tint-green text-primary" : "bg-background text-muted-foreground")}>
            {BATCH_KIND_LABELS[k]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="जात">
          <select className="field" value={breed} onChange={(e) => setBreed(e.target.value)}>
            {Array.from(new Set(["गावरान", "कडकनाथ", "BV-380", "RIR", "सोनाली", "ब्रॉयलर", "इतर", breed])).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="पक्ष्यांची संख्या"><NumInput value={count} onChange={setCount} step="1" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="आल्याची तारीख"><DateInput value={startDate} onChange={setStartDate} /></Field>
        <Field label="त्या दिवशी वय (दिवस)"><NumInput value={age} onChange={setAge} step="1" /></Field>
      </div>
      {ex ? null : (
        <label className="flex items-start gap-3 rounded-2xl bg-tint-green p-3">
          <input type="checkbox" className="mt-1 size-4 accent-primary" checked={withSchedule} onChange={(e) => setWithSchedule(e.target.checked)} />
          <span className="text-sm">
            <b className="text-primary">लसीकरण आठवण जोडा</b>
            <span className="block text-muted-foreground">पक्ष्यांच्या वयानुसार नेहमीचे लसीकरण वेळापत्रक आपोआप तयार होईल.</span>
          </span>
        </label>
      )}
      <Field label="टीप (ऐच्छिक)">
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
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
      submitLabel={ex ? UPDATE_LABEL : "ग्राहक जोडा"}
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
      <Field label="नाव"><input className="field" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="मोबाईल"><input className="field" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        <Field label="गाव"><input className="field" value={village} onChange={(e) => setVillage(e.target.value)} /></Field>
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
      title={ex ? "जमा रक्कम संपादित करा" : "जमा रक्कम"}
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
      <Field label="ग्राहक" {...(customerId ? { hint: `बाकी: ${fmtRupee(balance)}` } : {})}>
        <select className="field" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">ग्राहक निवडा</option>
          {d.customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {fmtRupee(customerBalance(d, c.id))}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="तारीख"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="रक्कम (₹)"><NumInput value={amount} onChange={setAmount} autoFocus /></Field>
      </div>
      <Field label="टीप (ऐच्छिक)">
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="उदा. फोन पे" />
      </Field>
    </Shell>
  );
}

function VaccineForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.vaccines.find((x) => x.id === preset.editId) : undefined;
  const [batchId, setBatchId] = useState(ex?.batchId ?? preset.batchId ?? d.batches[0]?.id ?? "");
  const [name, setName] = useState(ex?.name ?? "");
  const [dueDate, setDueDate] = useState(ex?.dueDate ?? todayStr());
  const [doneDate, setDoneDate] = useState(ex?.doneDate ?? "");
  const [note, setNote] = useState(ex?.note ?? "");
  return (
    <Shell
      title={ex ? "लसीकरण संपादित करा" : "लसीकरण आठवण"}
      desc="एखादी लस किंवा औषध ठराविक दिवशी द्यायचे असल्यास आठवण जोडा."
      submitLabel={ex ? UPDATE_LABEL : "आठवण जोडा"}
      onSubmit={() => {
        if (!batchId) {
          toast.error("आधी बॅच जोडा / निवडा");
          return false;
        }
        if (!name.trim()) {
          toast.error("लसीचे नाव भरा");
          return false;
        }
        const rec = { batchId, name: name.trim(), dueDate, doneDate, note };
        if (ex) farm.updateVaccine(ex.id, rec);
        else farm.addVaccine(rec);
        toast.success(ex ? "लसीकरण अपडेट झाले" : "आठवण जोडली");
        return true;
      }}
    >
      <Field label="बॅच"><BatchSelect value={batchId} onChange={setBatchId} allowNone={false} /></Field>
      <Field label="लस / औषध"><input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="उदा. लासोटा बूस्टर" autoFocus /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="देण्याची तारीख"><DateInput value={dueDate} onChange={setDueDate} /></Field>
        {ex ? (
          <Field label="दिल्याची तारीख" hint="रिकामे = अजून दिली नाही">
            <input className="field" type="date" value={doneDate} onChange={(e) => setDoneDate(e.target.value)} />
          </Field>
        ) : null}
      </div>
      <Field label="टीप (ऐच्छिक)"><input className="field" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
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
      submitLabel="जतन करा"
      onSubmit={() => {
        farm.updateSettings({ ownerName: ownerName.trim(), phone: phone.trim(), upiId: upiId.trim() });
        toast.success("माहिती जतन झाली");
        return true;
      }}
    >
      <Field label="मालकाचे नाव">
        <input className="field" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="उदा. श्री. गणेश पाटील" autoFocus />
      </Field>
      <Field label="मो. नं.">
        <input className="field" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </Field>
      <Field label="UPI ID">
        <input className="field" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@okaxis" />
      </Field>
    </Shell>
  );
}

function WeightForm() {
  const d = useFarm();
  const { preset } = useForms();
  const b = d.batches.find((x) => x.id === preset.batchId);
  const editIndex = preset.editId === undefined ? undefined : Number(preset.editId);
  const existing = editIndex === undefined ? undefined : b?.weights?.[editIndex];
  const [date, setDate] = useState(existing?.date ?? todayStr());
  const [g, setG] = useState(existing ? String(existing.g) : "");
  return (
    <Shell
      title={existing ? "वजन नोंद संपादित करा" : "वजन नोंद"}
      submitLabel={existing ? UPDATE_LABEL : "नोंद जतन करा"}
      desc={b ? `${b.name} · सरासरी पक्ष्याचे वजन ग्रॅममध्ये` : ""}
      onSubmit={() => {
        if (!b || n(g) <= 0) {
          toast.error("वजन भरा");
          return false;
        }
        const record = { date, g: Math.round(n(g)) };
        const weights = (existing ? (b.weights ?? []).map((w, i) => i === editIndex ? record : w) : [...(b.weights ?? []), record]).sort((x, y) => x.date.localeCompare(y.date));
        const latest = weights.at(-1);
        if (!latest) return false;
        farm.updateBatch(b.id, { weights, avgWeightG: latest.g });
        toast.success("वजन जतन झाले");
        return true;
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="तारीख"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="सरासरी वजन (ग्रॅम)"><NumInput value={g} onChange={setG} step="1" autoFocus /></Field>
      </div>
    </Shell>
  );
}

function LooseBirdsForm() {
  const d = useFarm();
  const [count, setCount] = useState(String(d.settings.looseBirds ?? 0));
  return (
    <Shell
      title="बॅचमध्ये न जोडलेले पक्षी"
      desc="फार्मवरील जे पक्षी कोणत्याही बॅचमध्ये नाहीत त्यांची संख्या. एकूण पक्ष्यांमध्ये मोजले जातात."
      submitLabel="जतन करा"
      onSubmit={() => {
        farm.updateSettings({ looseBirds: Math.max(0, Math.round(n(count))) });
        toast.success("माहिती जतन झाली");
        return true;
      }}
    >
      <Field label="पक्ष्यांची संख्या"><NumInput value={count} onChange={setCount} step="1" autoFocus /></Field>
    </Shell>
  );
}

const FORMS: Record<FormKind, () => ReactNode> = {
  weight: WeightForm,
  loose: LooseBirdsForm,
  daily: DailyForm,
  sale: SaleForm,
  feed: FeedForm,
  batch: BatchForm,
  customer: CustomerForm,
  payment: PaymentForm,
  vaccine: VaccineForm,
  owner: OwnerForm,
};

/** All entry popups, mounted once in the root layout. Closed dialogs unmount, so fields start empty. */
export function FarmDialogs() {
  const { kind, preset, close } = useForms();
  const Form = kind ? FORMS[kind] : null;
  return (
    <Dialog open={kind !== null} onOpenChange={(o) => !o && close()}>
      <DialogContent>{Form ? <Form key={`${kind}-${preset.editId ?? "new"}-${preset.customerId ?? ""}-${preset.batchId ?? ""}`} /> : null}</DialogContent>
    </Dialog>
  );
}
