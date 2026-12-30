import { createFileRoute } from "@tanstack/react-router";
import { Egg } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { ProViewOnlyBanner } from "@/components/farm/pro-view-banner";
import { useUpgradePrompt } from "@/components/farm/upgrade-prompt";
import { Button } from "@/components/ui/button";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { farm, useFarm } from "@/lib/farm/store";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/lab")({
  head: () =>
    buildPageHead({
      title: "हॅचरी व इनक्युबेटर नोंदी | Hatchery & Incubator Log · GavRan Farm",
      description:
        "इनक्युबेटरमधील अंडी, उबवणी दर, 21 दिवसांच्या आठवणी आणि निघालेल्या पिल्लांच्या नोंदी. Track poultry hatching batches & incubator performance.",
      path: "/lab",
    }),
  component: IncubatorLogPage,
});

const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm";

function HatchLog() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const blank = {
    setDate: todayStr(),
    eggsSet: "",
    hatched: "",
    note: "",
    externalEggs: false,
    completed: false,
  };
  const [f, setF] = useState(blank);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!unlocked) {
      openUpgradePrompt("hatchery");
      return;
    }
    const eggsSet = Number(f.eggsSet) || 0;
    const hatched = Math.min(Number(f.hatched) || 0, eggsSet);
    const rec = {
      setDate: f.setDate,
      eggsSet,
      hatched,
      note: f.note.trim(),
      externalEggs: f.externalEggs,
      status: (f.completed || hatched > 0 ? "completed" : "active") as "active" | "completed",
    };
    farm.addHatch(rec);
    toast.success("नोंद जतन झाली");
    setF(blank);
  };
  const list = [...d.hatches].sort((a, b) => b.setDate.localeCompare(a.setDate));
  return (
    <Panel>
      <SectionHeader title="इनक्युबेटर नोंदी" sub="अंडी ठेवली व पिल्ले निघाली" />
      <form onSubmit={submit} className="grid gap-2.5">
        <label className="grid gap-1">
          <span className="text-sm font-semibold">अंडी ठेवल्याची तारीख</span>
          <input
            type="date"
            required
            className={input}
            value={f.setDate}
            onChange={(e) => setF({ ...f, setDate: e.target.value })}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1">
            <span className="text-sm font-semibold">ठेवलेली अंडी</span>
            <input
              required
              inputMode="numeric"
              className={input}
              value={f.eggsSet}
              onChange={(e) => setF({ ...f, eggsSet: e.target.value })}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-semibold">निघालेली पिल्ले</span>
            <input
              inputMode="numeric"
              className={input}
              value={f.hatched}
              onChange={(e) => setF({ ...f, hatched: e.target.value })}
            />
          </label>
        </div>
        <div className="grid gap-2 rounded-xl border bg-muted/40 p-2.5 text-xs font-semibold">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={f.externalEggs}
              onChange={(e) => setF({ ...f, externalEggs: e.target.checked })}
            />
            <span>बाहेरून आणलेली अंडी (फार्मच्या अंडी साठ्यातून वजा करू नका)</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={f.completed}
              onChange={(e) => setF({ ...f, completed: e.target.checked })}
            />
            <span>उबवणी पूर्ण झाली (0 पिल्ले निघाली तरी बंद करा)</span>
          </label>
        </div>
        <input
          className={input}
          placeholder="टीप"
          value={f.note}
          onChange={(e) => setF({ ...f, note: e.target.value })}
        />
        <Button type="submit">
          <Egg />
          नोंद जोडा
        </Button>
      </form>
      <div className="mt-3 grid gap-2">
        {list.length === 0 ? (
          <EmptyNote>अजून नोंदी नाहीत</EmptyNote>
        ) : (
          list.map((h) => (
            <div
              key={h.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-3 text-sm"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                  <span>
                    {formatDate(h.setDate)} · {h.hatched}/{h.eggsSet} पिल्ले
                  </span>
                  {h.externalEggs ? (
                    <span className="rounded bg-tint-sky px-1.5 py-0.5 text-[10px] font-bold text-tint-sky-ink">
                      बाहेरील अंडी
                    </span>
                  ) : null}
                  {h.status === "completed" && h.hatched === 0 ? (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                      पूर्ण
                    </span>
                  ) : null}
                </div>
                <div className="text-xs text-muted-foreground">
                  उबवणी दर {h.eggsSet ? Math.round((h.hatched / h.eggsSet) * 100) : 0}%
                  {h.note ? ` · ${h.note}` : ""}
                </div>
              </div>
              <RowActions
                onEdit={() => {
                  if (!unlocked) {
                    openUpgradePrompt("hatchery");
                    return;
                  }
                  open("hatch", { editId: h.id });
                }}
                onDelete={(reason) => {
                  if (!unlocked) {
                    openUpgradePrompt("hatchery");
                    return;
                  }
                  farm.deleteHatch(h.id, reason);
                  toast.success("नोंद काढली");
                }}
              />
            </div>
          ))
        )}
      </div>
    </Panel>
  );
}

function IncubatorLogPage() {
  const { unlocked } = useUpgradePrompt();

  return (
    <div className="grid gap-5">
      <PageTitle title="उबवणी व हॅचरी" sub="इनक्युबेटर उबवणी बॅच आणि हॅचरी ट्रॅकर" />
      {!unlocked ? <ProViewOnlyBanner feature="hatchery" /> : null}
      <HatchLog />
    </div>
  );
}
