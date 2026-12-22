import { createFileRoute, Link } from "@tanstack/react-router";
import { Egg, Lock, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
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
import { formatDate, todayStr } from "@/lib/farm/dates";
import { farm, useDemoMode, useFarm } from "@/lib/farm/store";
import type { Hatch } from "@/lib/farm/types";
import { useProStatus } from "@/lib/pro";

const DESC = "इनक्युबेटर उबवणी नोंदी आणि हॅचरी ट्रॅकर.";
export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { title: "इनक्युबेटर नोंदी | GavRan Farm" },
      { name: "description", content: DESC },
      { property: "og:title", content: "इनक्युबेटर नोंदी | GavRan Farm" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
    ],
  }),
  component: IncubatorLogPage,
});

const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm";

function HatchLog() {
  const d = useFarm();
  const blank = {
    setDate: todayStr(),
    eggsSet: "",
    hatched: "",
    note: "",
    externalEggs: false,
    completed: false,
  };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [hatchToDelete, setHatchToDelete] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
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
    if (editId) farm.updateHatch(editId, rec);
    else farm.addHatch(rec);
    toast.success("नोंद जतन झाली");
    setF(blank);
    setEditId(null);
  };
  const edit = (h: Hatch) => {
    setEditId(h.id);
    setF({
      setDate: h.setDate,
      eggsSet: String(h.eggsSet),
      hatched: String(h.hatched),
      note: h.note,
      externalEggs: Boolean(h.externalEggs),
      completed: h.status === "completed",
    });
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
          {editId ? "बदल जतन करा" : "नोंद जोडा"}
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
              <div className="flex shrink-0 gap-1">
                <Button size="sm" variant="ghost" aria-label="संपादित करा" onClick={() => edit(h)}>
                  <Pencil />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="काढा"
                  className="text-destructive"
                  onClick={() => setHatchToDelete(h.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <AlertDialog
        open={hatchToDelete != null}
        onOpenChange={(open) => !open && setHatchToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ही नोंद काढायची?</AlertDialogTitle>
            <AlertDialogDescription>ही क्रिया परत आणता येणार नाही.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const id = hatchToDelete;
                setHatchToDelete(null);
                if (id) farm.deleteHatch(id);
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

function IncubatorLogPage() {
  const pro = useProStatus();
  const demo = useDemoMode();
  const unlocked = demo || (pro.isPro && !pro.isExpired);

  return (
    <div className="grid gap-5">
      <PageTitle title="इनक्युबेटर नोंदी" sub="उबवणी बॅच आणि हॅचरी ट्रॅकर" />
      {unlocked ? (
        <HatchLog />
      ) : (
        <Panel>
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Lock className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-primary">इनक्युबेटर नोंदी</div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                वैयक्तिक इनक्युबेटर नोंदी व हॅचरी आठवणी वापरण्यासाठी PRO प्लॅन सक्रिय करा.
              </p>
              <Button asChild size="sm" variant="gold" className="mt-3 font-bold">
                <Link to="/plans">प्लॅन्स पहा</Link>
              </Button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
