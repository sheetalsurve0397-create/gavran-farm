import { createFileRoute } from "@tanstack/react-router";
import { Bird, ChevronDown, Download, Pencil, Plus, RotateCcw, Save, Syringe, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { VaccineRow } from "@/components/farm/vaccine-list";
import { Button } from "@/components/ui/button";
import { batchAgeDays, batchBirds } from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtNum } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/more")({
  head: () => ({
    meta: [
      { title: "बॅच आणि सेटिंग्ज | GavRanFarm" },
      { name: "description", content: "पोल्ट्री बॅच, लसीकरण वेळापत्रक, फार्मची माहिती आणि डेटा बॅकअप." },
      { property: "og:title", content: "बॅच आणि सेटिंग्ज | GavRanFarm" },
      { property: "og:description", content: "पोल्ट्री बॅच, लसीकरण वेळापत्रक, फार्मची माहिती आणि डेटा बॅकअप." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: More,
});

function ageLabel(days: number) {
  if (days < 0) return "अजून आले नाहीत";
  const w = Math.floor(days / 7);
  return w > 0 ? `${w} आठवडे ${days % 7} दिवस` : `${days} दिवस`;
}

function Batches() {
  const d = useFarm();
  const today = useToday();
  const { open } = useForms();
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <Panel>
      <SectionHeader
        title="बॅच व्यवस्थापन"
        sub="प्रत्येक बॅचचे पक्षी, वय आणि लसीकरण"
        right={<Button size="sm" onClick={() => open("batch")}><Plus />नवीन बॅच</Button>}
      />
      {d.batches.length === 0 ? (
        <EmptyNote>अजून बॅच नाही. "नवीन बॅच" दाबून पक्षी जोडा.</EmptyNote>
      ) : (
        <ul className="grid gap-3">
          {d.batches.map((b) => {
            const vacc = d.vaccines.filter((v) => v.batchId === b.id).sort((x, y) => x.dueDate.localeCompare(y.dueDate));
            const done = vacc.filter((v) => v.doneDate).length;
            const isOpen = expanded === b.id;
            const alive = batchBirds(d, b.id);
            return (
              <li key={b.id} className="rounded-2xl border bg-background p-3">
                <button type="button" onClick={() => setExpanded(isOpen ? null : b.id)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left">
                  <span className="grid size-11 place-items-center rounded-xl bg-tint-green text-tint-green-ink"><Bird className="size-5" /></span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-base font-bold">{b.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {b.breed} · {today ? ageLabel(batchAgeDays(b.startDate, b.ageAtStartDays, today)) : ""}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-lg font-bold text-primary">{fmtNum(alive)}</span>
                    <span className="block text-[11px] text-muted-foreground">/{fmtNum(b.birdCount)} पक्षी</span>
                  </span>
                </button>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <Syringe className="size-3.5" />
                  लसीकरण {done}/{vacc.length}
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${vacc.length ? (done / vacc.length) * 100 : 0}%` }} />
                  </div>
                  <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
                </div>
                <div className="mt-3 flex justify-end">
                  <Button size="sm" variant="soft" onClick={() => open("batch", { editId: b.id })}><Pencil />संपादित करा</Button>
                </div>
                {isOpen ? (
                  <div className="mt-3 border-t pt-2">
                    <p className="text-xs text-muted-foreground">आल्याची तारीख: {formatDate(b.startDate)} · मृत/विकलेले: {fmtNum(b.birdCount - alive)}{b.note ? ` · ${b.note}` : ""}</p>
                    {vacc.length === 0 ? (
                      <p className="py-3 text-sm text-muted-foreground">या बॅचसाठी लसीकरण आठवण नाही.</p>
                    ) : (
                      <ul className="divide-y">
                        {vacc.map((v) => <VaccineRow key={v.id} v={v} today={today} allowDelete />)}
                      </ul>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button size="sm" variant="soft" onClick={() => open("vaccine", { batchId: b.id })}><Syringe />लस आठवण जोडा</Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => window.confirm(`${b.name} बॅच काढायची? त्याची लसीकरण आठवणही जाईल.`) && farm.deleteBatch(b.id)}>
                        <Trash2 />बॅच काढा
                      </Button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function SettingsForm() {
  const d = useFarm();
  const [farmName, setFarmName] = useState(d.settings.farmName);
  const [village, setVillage] = useState(d.settings.village);
  const [ownerName, setOwnerName] = useState(d.settings.ownerName);
  useEffect(() => {
    setFarmName(d.settings.farmName);
    setVillage(d.settings.village);
    setOwnerName(d.settings.ownerName);
  }, [d.settings]);
  return (
    <Panel>
      <SectionHeader title="फार्मची माहिती" sub="बॅनरवर दिसणारी माहिती" />
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          farm.updateSettings({ farmName: farmName.trim() || "माझा पोल्ट्री फार्म", village: village.trim(), ownerName: ownerName.trim() });
          toast.success("माहिती जतन झाली");
        }}
      >
        <label className="grid gap-1.5"><span className="text-sm font-semibold">फार्मचे नाव</span><input className="field" value={farmName} onChange={(e) => setFarmName(e.target.value)} /></label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">गाव</span><input className="field" value={village} onChange={(e) => setVillage(e.target.value)} /></label>
        <label className="grid gap-1.5"><span className="text-sm font-semibold">मालकाचे नाव</span><input className="field" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></label>
        <Button type="submit" size="xl"><Save />जतन करा</Button>
      </form>
    </Panel>
  );
}

function Backup() {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <Panel>
      <SectionHeader title="डेटा बॅकअप" sub="सर्व नोंदी याच फोनमध्ये साठवल्या जातात. वेळोवेळी बॅकअप घ्या." />
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="soft"
          size="xl"
          onClick={() => {
            const blob = new Blob([farm.exportJson()], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `gavranfarm-backup-${todayStr()}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          <Download />बॅकअप घ्या
        </Button>
        <Button variant="soft" size="xl" onClick={() => fileRef.current?.click()}>
          <Upload />बॅकअप भरा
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
          if (!window.confirm("सध्याच्या सर्व नोंदी बॅकअपने बदलायच्या?")) return;
          try {
            farm.importJson(await f.text());
            toast.success("बॅकअप भरला");
          } catch {
            toast.error("ही बॅकअप फाईल वाचता आली नाही");
          }
        }}
      />
      <Button
        variant="ghost"
        className="mt-3 w-full text-destructive"
        onClick={() => window.confirm("सर्व नोंदी कायमच्या पुसायच्या? हे परत आणता येणार नाही.") && farm.reset()}
      >
        <RotateCcw />सर्व नोंदी पुसा
      </Button>
    </Panel>
  );
}

function More() {
  return (
    <div className="grid gap-5">
      <PageTitle title="अधिक" sub="बॅच, लसीकरण आणि सेटिंग्ज" />
      <Batches />
      <SettingsForm />
      <Backup />
      <p className="text-center text-xs text-muted-foreground">GavRanFarm · इंटरनेट नसतानाही चालते</p>
    </div>
  );
}
