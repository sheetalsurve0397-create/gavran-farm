import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { batchBirds, customerBalance, eggStock, feedStock } from "@/lib/farm/calc";
import { todayStr } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS, SALE_ITEM_UNITS, type SaleItem } from "@/lib/farm/types";
import { useForms, type FormKind } from "./forms-context";

const n = (v: string) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
};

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

function DailyForm() {
  const d = useFarm();
  const [date, setDate] = useState(todayStr());
  const [batchId, setBatchId] = useState(d.batches.length === 1 ? (d.batches[0]?.id ?? "") : "");
  const [eggs, setEggs] = useState("");
  const [broken, setBroken] = useState("");
  const [feed, setFeed] = useState("");
  const [mortality, setMortality] = useState("");
  const [note, setNote] = useState("");
  return (
    <Shell
      title="अंडी / खाद्य नोंद"
      desc={`आजची अंडी, वापरलेले खाद्य आणि मृत पक्षी. खाद्य शिल्लक: ${fmtKg(feedStock(d))}`}
      onSubmit={() => {
        if (!eggs && !feed && !mortality) {
          toast.error("किमान एक आकडा भरा");
          return false;
        }
        if (n(broken) > n(eggs)) {
          toast.error("फुटलेली अंडी एकूण अंड्यांपेक्षा जास्त असू शकत नाहीत");
          return false;
        }
        farm.addDaily({ date, batchId, eggs: n(eggs), brokenEggs: n(broken), feedUsedKg: n(feed), mortality: n(mortality), note });
        toast.success("रोजची नोंद जतन झाली");
        return true;
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="तारीख"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="बॅच"><BatchSelect value={batchId} onChange={setBatchId} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="एकूण अंडी"><NumInput value={eggs} onChange={setEggs} step="1" autoFocus /></Field>
        <Field label="फुटलेली अंडी"><NumInput value={broken} onChange={setBroken} step="1" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="खाद्य वापर (किलो)"><NumInput value={feed} onChange={setFeed} /></Field>
        <Field label="मृत पक्षी"><NumInput value={mortality} onChange={setMortality} step="1" /></Field>
      </div>
      <Field label="टीप (ऐच्छिक)">
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="उदा. पाणी बदलले" />
      </Field>
    </Shell>
  );
}

function SaleForm() {
  const d = useFarm();
  const { preset, open } = useForms();
  const [date, setDate] = useState(todayStr());
  const [customerId, setCustomerId] = useState(preset.customerId ?? "");
  const [item, setItem] = useState<SaleItem>("eggs");
  const [batchId, setBatchId] = useState("");
  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  const [paid, setPaid] = useState("");
  const [note, setNote] = useState("");
  const total = Math.round(n(qty) * n(rate) * 100) / 100;
  const due = Math.max(0, total - n(paid));
  const stockHint =
    item === "eggs" ? `शिल्लक अंडी: ${fmtNum(eggStock(d))}` : item === "birds" && batchId ? `बॅचमध्ये पक्षी: ${fmtNum(batchBirds(d, batchId))}` : undefined;
  return (
    <Shell
      title="विक्री नोंद"
      desc="विक्री आणि उधारी एकाच ठिकाणी. बाकी रक्कम ग्राहकाच्या खात्यावर जाते."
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
        if (item === "eggs" && n(qty) > eggStock(d)) {
          toast.error(`शिल्लक अंडी फक्त ${fmtNum(eggStock(d))} आहेत`);
          return false;
        }
        farm.addSale({ date, customerId, item, batchId: item === "birds" ? batchId : "", qty: n(qty), rate: n(rate), total, paid: n(paid), note });
        toast.success(due > 0 ? `विक्री जतन झाली · ${fmtRupee(due)} उधारी` : "विक्री जतन झाली");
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
          <Button type="button" variant="soft" className="h-11" onClick={() => open("customer", { customerId: "__return_sale" })}>
            + नवीन
          </Button>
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
  const [date, setDate] = useState(todayStr());
  const [feedType, setFeedType] = useState("लेयर खाद्य");
  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  const [supplier, setSupplier] = useState("");
  const total = Math.round(n(qty) * n(rate) * 100) / 100;
  return (
    <Shell
      title="खाद्य खरेदी"
      desc={`खरेदी केलेले खाद्य शिल्लक साठ्यात जोडले जाते. सध्या: ${fmtKg(feedStock(d))}`}
      onSubmit={() => {
        if (n(qty) <= 0) {
          toast.error("खाद्य किती किलो ते भरा");
          return false;
        }
        farm.addFeedPurchase({ date, feedType, qtyKg: n(qty), ratePerKg: n(rate), total, supplier });
        toast.success(`${fmtKg(n(qty))} खाद्य साठ्यात जोडले`);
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
      <div className="grid grid-cols-2 gap-3">
        <Field label="प्रमाण (किलो)" hint="१ पोते = ५० किलो"><NumInput value={qty} onChange={setQty} autoFocus /></Field>
        <Field label="दर (₹ / किलो)"><NumInput value={rate} onChange={setRate} /></Field>
      </div>
      <div className="flex justify-between rounded-2xl bg-muted p-3 text-sm"><span>एकूण खर्च</span><b>{fmtRupee(total)}</b></div>
      <Field label="विक्रेता / दुकान (ऐच्छिक)">
        <input className="field" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
      </Field>
    </Shell>
  );
}

function BatchForm() {
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("गावरान");
  const [startDate, setStartDate] = useState(todayStr());
  const [age, setAge] = useState("1");
  const [count, setCount] = useState("");
  const [note, setNote] = useState("");
  const [withSchedule, setWithSchedule] = useState(true);
  return (
    <Shell
      title="नवीन बॅच"
      desc="नवीन पक्षी आल्यावर बॅच जोडा. एकूण पक्षी आपोआप वाढतील."
      submitLabel="बॅच जोडा"
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("बॅचचे नाव भरा");
          return false;
        }
        if (n(count) <= 0) {
          toast.error("पक्ष्यांची संख्या भरा");
          return false;
        }
        farm.addBatch({ name: name.trim(), breed, startDate, ageAtStartDays: Math.max(0, Math.round(n(age))), birdCount: Math.round(n(count)), note }, withSchedule);
        toast.success(withSchedule ? "बॅच आणि लसीकरण वेळापत्रक जोडले" : "बॅच जोडली");
        return true;
      }}
    >
      <Field label="बॅचचे नाव">
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="उदा. बॅच १ - शेड A" autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="जात">
          <select className="field" value={breed} onChange={(e) => setBreed(e.target.value)}>
            {["गावरान", "कडकनाथ", "BV-380", "RIR", "सोनाली", "ब्रॉयलर", "इतर"].map((t) => (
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
      <label className="flex items-start gap-3 rounded-2xl bg-tint-green p-3">
        <input type="checkbox" className="mt-1 size-4 accent-primary" checked={withSchedule} onChange={(e) => setWithSchedule(e.target.checked)} />
        <span className="text-sm">
          <b className="text-primary">लसीकरण आठवण जोडा</b>
          <span className="block text-muted-foreground">पक्ष्यांच्या वयानुसार नेहमीचे लसीकरण वेळापत्रक आपोआप तयार होईल.</span>
        </span>
      </label>
      <Field label="टीप (ऐच्छिक)">
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
    </Shell>
  );
}

function CustomerForm() {
  const { preset, open } = useForms();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [village, setVillage] = useState("");
  return (
    <Shell
      title="नवीन ग्राहक"
      desc="ग्राहक जोडल्यावर त्यांची उधारी आणि जमा रक्कम वेगळी दिसेल."
      submitLabel="ग्राहक जोडा"
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("ग्राहकाचे नाव भरा");
          return false;
        }
        const id = farm.addCustomer({ name: name.trim(), phone: phone.trim(), village: village.trim() });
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
  const [date, setDate] = useState(todayStr());
  const [customerId, setCustomerId] = useState(preset.customerId ?? "");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const balance = customerId ? customerBalance(d, customerId) : 0;
  return (
    <Shell
      title="जमा रक्कम"
      desc="ग्राहकाने उधारी फेडली की इथे नोंद करा. येणे बाकी आपोआप कमी होईल."
      onSubmit={() => {
        if (!customerId) {
          toast.error("ग्राहक निवडा");
          return false;
        }
        if (n(amount) <= 0) {
          toast.error("रक्कम भरा");
          return false;
        }
        farm.addPayment({ date, customerId, amount: n(amount), note });
        toast.success(`${fmtRupee(n(amount))} जमा झाले`);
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
  const [batchId, setBatchId] = useState(preset.batchId ?? d.batches[0]?.id ?? "");
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState(todayStr());
  const [note, setNote] = useState("");
  return (
    <Shell
      title="लसीकरण आठवण"
      desc="एखादी लस किंवा औषध ठराविक दिवशी द्यायचे असल्यास आठवण जोडा."
      submitLabel="आठवण जोडा"
      onSubmit={() => {
        if (!batchId) {
          toast.error("आधी बॅच जोडा / निवडा");
          return false;
        }
        if (!name.trim()) {
          toast.error("लसीचे नाव भरा");
          return false;
        }
        farm.addVaccine({ batchId, name: name.trim(), dueDate, doneDate: "", note });
        toast.success("आठवण जोडली");
        return true;
      }}
    >
      <Field label="बॅच"><BatchSelect value={batchId} onChange={setBatchId} allowNone={false} /></Field>
      <Field label="लस / औषध"><input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="उदा. लासोटा बूस्टर" autoFocus /></Field>
      <Field label="देण्याची तारीख"><DateInput value={dueDate} onChange={setDueDate} /></Field>
      <Field label="टीप (ऐच्छिक)"><input className="field" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
    </Shell>
  );
}

const FORMS: Record<FormKind, () => ReactNode> = {
  daily: DailyForm,
  sale: SaleForm,
  feed: FeedForm,
  batch: BatchForm,
  customer: CustomerForm,
  payment: PaymentForm,
  vaccine: VaccineForm,
};

/** All entry popups, mounted once in the root layout. Closed dialogs unmount, so fields start empty. */
export function FarmDialogs() {
  const { kind, close } = useForms();
  const Form = kind ? FORMS[kind] : null;
  return (
    <Dialog open={kind !== null} onOpenChange={(o) => !o && close()}>
      <DialogContent>{Form ? <Form key={kind} /> : null}</DialogContent>
    </Dialog>
  );
}
