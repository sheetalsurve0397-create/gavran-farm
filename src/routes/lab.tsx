import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Crown, Egg, FlaskConical, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { farm, useFarm } from "@/lib/farm/store";
import type { Hatch } from "@/lib/farm/types";
import { PURCHASES } from "@/lib/plans";

const DESC = "घरगुती थर्माकोल इनक्युबेटरचा वाडीकोतावडे, सातारा येथील यशस्वी अनुभव, उबवणी नोंदी, ई-बुक आणि ॲप प्लॅन.";
export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { title: "फार्म लॅब | GavRanFarm" },
      { name: "description", content: DESC },
      { property: "og:title", content: "फार्म लॅब | GavRanFarm" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Lab,
});

const EBOOK_URL = PURCHASES.ebook.url;
const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm";

function HatchLog() {
  const d = useFarm();
  const blank = { setDate: todayStr(), eggsSet: "", hatched: "", note: "" };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const eggsSet = Number(f.eggsSet) || 0;
    const hatched = Math.min(Number(f.hatched) || 0, eggsSet);
    const rec = { setDate: f.setDate, eggsSet, hatched, note: f.note.trim() };
    if (editId) farm.updateHatch(editId, rec);
    else farm.addHatch(rec);
    toast.success("नोंद जतन झाली");
    setF(blank);
    setEditId(null);
  };
  const edit = (h: Hatch) => {
    setEditId(h.id);
    setF({ setDate: h.setDate, eggsSet: String(h.eggsSet), hatched: String(h.hatched), note: h.note });
  };
  const list = [...d.hatches].sort((a, b) => b.setDate.localeCompare(a.setDate));
  return (
    <Panel>
      <SectionHeader title="इनक्युबेटर नोंदी" sub="अंडी ठेवली व पिल्ले निघाली" />
      <form onSubmit={submit} className="grid gap-2.5">
        <label className="grid gap-1"><span className="text-sm font-semibold">अंडी ठेवल्याची तारीख</span><input type="date" required className={input} value={f.setDate} onChange={(e) => setF({ ...f, setDate: e.target.value })} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1"><span className="text-sm font-semibold">ठेवलेली अंडी</span><input required inputMode="numeric" className={input} value={f.eggsSet} onChange={(e) => setF({ ...f, eggsSet: e.target.value })} /></label>
          <label className="grid gap-1"><span className="text-sm font-semibold">निघालेली पिल्ले</span><input inputMode="numeric" className={input} value={f.hatched} onChange={(e) => setF({ ...f, hatched: e.target.value })} /></label>
        </div>
        <input className={input} placeholder="टीप" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
        <Button type="submit"><Egg />{editId ? "बदल जतन करा" : "नोंद जोडा"}</Button>
      </form>
      <div className="mt-3 grid gap-2">
        {list.length === 0 ? <EmptyNote>अजून नोंदी नाहीत</EmptyNote> : list.map((h) => (
          <div key={h.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-3 text-sm">
            <div className="min-w-0">
              <div className="font-semibold">{formatDate(h.setDate)} · {h.hatched}/{h.eggsSet} पिल्ले</div>
              <div className="text-xs text-muted-foreground">उबवणी दर {h.eggsSet ? Math.round((h.hatched / h.eggsSet) * 100) : 0}%{h.note ? ` · ${h.note}` : ""}</div>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button size="sm" variant="ghost" aria-label="संपादित करा" onClick={() => edit(h)}><Pencil /></Button>
              <Button size="sm" variant="ghost" aria-label="काढा" className="text-destructive" onClick={() => window.confirm("ही नोंद काढायची?") && farm.deleteHatch(h.id)}><Trash2 /></Button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Plans() {
  return (
    <Panel>
      <SectionHeader title="GavRan Farm PRO प्लॅन्स" sub="मासिक व वार्षिक प्लॅन्स पहा" />
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border bg-card p-3">
          <div className="text-2xl font-extrabold text-primary">₹{PURCHASES.monthly.price}</div>
          <div className="text-xs text-muted-foreground">मासिक PRO</div>
        </div>
        <div className="rounded-2xl border border-gold bg-pine p-3 text-pine-foreground">
          <div className="text-2xl font-extrabold text-gold">₹{PURCHASES.yearly.price}</div>
          <div className="text-xs text-pine-foreground/85">वार्षिक PRO</div>
          <div className="mt-1 text-xs font-semibold text-gold">मोफत ई-बुक</div>
        </div>
      </div>
      <Button asChild size="lg" variant="gold" className="mt-3 w-full font-extrabold">
        <Link to="/plans">
          <Crown />
          माझे खाते व प्लॅन पहा
        </Link>
      </Button>
    </Panel>
  );
}

function Lab() {
  return (
    <div className="grid gap-5">
      <PageTitle title="फार्म लॅब" sub="आमचे प्रयोग आणि अनुभव" />
      <Panel>
        <SectionHeader title="घरगुती थर्माकोल इनक्युबेटर" sub="वाडीकोतावडे, ता. पाटण, जि. सातारा" />
        <p className="text-sm leading-relaxed">
          आम्ही घरीच थर्माकोलच्या पेटीपासून इनक्युबेटर बनवला. पहिल्या प्रयत्नात शिकत शिकत ३ निरोगी पिल्ले निघाली. अनुभवातून तापमान व आर्द्रता सुधारली आणि पुढच्या बॅचमध्ये १० पैकी १० पिल्ले निघाली!
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-2xl bg-secondary p-3"><div className="text-xs text-muted-foreground">पहिली बॅच</div><div className="text-xl font-extrabold text-primary">३ पिल्ले</div><div className="text-xs">सुरक्षित निघाली</div></div>
          <div className="rounded-2xl bg-pine p-3 text-pine-foreground"><div className="text-xs opacity-80">नवीन बॅच</div><div className="text-xl font-extrabold">१०/१०</div><div className="text-xs">१००% उबवणी दर</div></div>
        </div>
        <Button asChild size="xl" className="mt-4 w-full">
          <a href={EBOOK_URL} target="_blank" rel="noopener noreferrer"><BookOpen />ई-बुक खरेदी करा (₹99)</a>
        </Button>
      </Panel>
      <Button asChild variant="outline"><a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer"><BookOpen />ई-बुक झलक</a></Button>
      <HatchLog />
      <Plans />
      <p className="flex items-center justify-center gap-1 text-center text-xs text-muted-foreground"><FlaskConical className="size-3.5" />support@gavranfarm.in</p>
    </div>
  );
}
