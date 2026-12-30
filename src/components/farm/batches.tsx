import {
  AlertTriangle,
  Bird,
  Check,
  CheckCheck,
  Egg,
  Layers,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  Syringe,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
  batchAgeDays,
  batchBirds,
  batchCounts,
  batchKind,
  batchSummary,
  filterBatches,
  isBatchActive,
  lastWeightG,
  nextVaccine,
  vaccineStatus,
} from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { BATCH_KIND_LABELS, type Batch } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { tr, useLang } from "@/lib/i18n";
import { useForms } from "./forms-context";
import { EmptyNote, SectionHeader, StatCard, VetDisclaimer } from "./ui-bits";
import { useUpgradePrompt } from "./upgrade-prompt";
import { VaccineRow } from "./vaccine-list";

function BatchCard({ batch: b }: { batch: Batch }) {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const t = (text: string) => tr(text, lang);
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const [healthOpen, setHealthOpen] = useState(false);
  const [confirmDeleteBatch, setConfirmDeleteBatch] = useState(false);
  const [weightIndexToDelete, setWeightIndexToDelete] = useState<number | null>(null);
  const [vaccineToDelete, setVaccineToDelete] = useState<{ id: string; name: string } | null>(null);
  const guardBatch = (fn: () => void) => {
    if (!unlocked) {
      openUpgradePrompt("batches");
      return;
    }
    fn();
  };
  const stats = batchSummary(d, b.id);
  const active = isBatchActive(b);
  const meat = batchKind(b) === "meat";
  const weight = lastWeightG(b);
  const next = nextVaccine(d, b.id);
  const status = next && today ? vaccineStatus(next, today) : "later";
  const vaccines = d.vaccines
    .filter((v) => v.batchId === b.id)
    .sort((a, z) => a.dueDate.localeCompare(z.dueDate));
  const alert = status === "overdue" || status === "today" || status === "soon";
  return (
    <article className="min-w-0 rounded-lg border bg-card p-4 shadow-card" data-no-translate>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-tint-green text-primary">
          {meat ? <Bird className="size-5" /> : <Egg className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-display text-lg font-bold">{b.name}</h3>
          <p className="text-xs text-muted-foreground">{t(BATCH_KIND_LABELS[batchKind(b)])}</p>
          <p className="mt-1 break-words text-xs text-muted-foreground">
            {b.breed} · {formatDate(b.startDate)}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${active ? "bg-tint-green text-tint-green-ink" : "bg-muted text-muted-foreground"}`}
        >
          {t(active ? "सुरू" : "पूर्ण")}
        </span>
      </div>

      <dl className="my-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">{t("सध्याचे पक्षी")}</dt>
          <dd className="font-bold text-primary">{fmtNum(batchBirds(d, b.id))}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("वय (दिवस)")}</dt>
          <dd className="font-bold">
            {today ? fmtNum(batchAgeDays(b.startDate, b.ageAtStartDays, today)) : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">
            {t(meat ? "सरासरी वजन (ग्रॅम)" : "एकूण अंडी")}
          </dt>
          <dd className="font-bold">
            {meat ? (weight === undefined ? "—" : fmtNum(weight)) : fmtNum(stats.eggs)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("मृत्यूदर %")}</dt>
          <dd
            className={`flex flex-wrap items-center gap-1.5 font-bold ${
              stats.mortalityPct > 5 ? "text-destructive" : ""
            }`}
          >
            <span>{fmtNum(Math.round(stats.mortalityPct * 10) / 10)}%</span>
            {stats.mortalityPct > 5 ? (
              <span className="inline-flex items-center gap-1 rounded bg-tint-rose px-1.5 py-0.5 text-[10px] font-bold text-tint-rose-ink">
                <AlertTriangle className="size-3 shrink-0" />
                {t("जास्त")}
              </span>
            ) : null}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs text-muted-foreground">{t("खाद्य वापर")}</dt>
          <dd className="font-bold">{fmtKg(stats.feedKg, lang)}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => open("daily", { batchId: b.id })}>
          <Plus />
          {t("नोंद भरा")}
        </Button>
        {meat ? (
          <Button
            size="sm"
            variant="soft"
            onClick={() => guardBatch(() => open("weight", { batchId: b.id }))}
          >
            {unlocked ? <Scale /> : <Lock className="size-3.5" />}
            {t("वजन")}
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="soft"
          aria-expanded={healthOpen}
          onClick={() => setHealthOpen(!healthOpen)}
        >
          <Syringe />
          {t("लसीकरण")}
        </Button>
      </div>

      <div className="mt-4 border-y py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold">{t("लसीकरण / तपासणी")}</h4>
          {alert ? (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${status === "overdue" ? "bg-tint-rose text-tint-rose-ink" : "bg-tint-amber text-tint-amber-ink"}`}
            >
              {t(status === "overdue" ? "उशीर" : status === "today" ? "आज" : "लवकरच")}
            </span>
          ) : null}
        </div>
        {next ? (
          <>
            <p className="mt-2 break-words text-sm">{next.name}</p>
            <p className="text-xs text-muted-foreground">
              {t("पुढील तारीख")}: {formatDate(next.dueDate)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="soft"
                onClick={() => guardBatch(() => open("vaccine", { editId: next.id }))}
              >
                {unlocked ? <Pencil /> : <Lock className="size-3.5" />}
                {t("बदला")}
              </Button>
              <Button
                size="sm"
                variant="soft"
                onClick={() =>
                  guardBatch(() => farm.setVaccineDone(next.id, today || todayStr()))
                }
              >
                {unlocked ? <Check /> : <Lock className="size-3.5" />}
                {t("पूर्ण")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label={t("काढा")}
                className="text-destructive hover:bg-tint-rose hover:text-destructive"
                onClick={() =>
                  guardBatch(() => setVaccineToDelete({ id: next.id, name: next.name }))
                }
              >
                <Trash2 />
                {t("काढा")}
              </Button>
            </div>
          </>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">{t("बाकी लसीकरण आठवण नाही.")}</p>
        )}
        {healthOpen ? (
          <div className="mt-3">
            <ul className="divide-y">
              {vaccines.map((v) => (
                <VaccineRow key={v.id} v={v} today={today} allowDelete guardPro />
              ))}
            </ul>
            <Button
              size="sm"
              variant="soft"
              className="mt-2"
              onClick={() => guardBatch(() => open("vaccine", { batchId: b.id }))}
            >
              {unlocked ? <Plus /> : <Lock className="size-3.5" />}
              {t("लस आठवण जोडा")}
            </Button>
          </div>
        ) : null}
        <VetDisclaimer />
      </div>

      <details className="border-b py-3">
        <summary className="cursor-pointer text-sm font-semibold">{t("पूर्ण आकडे व हिशोब")}</summary>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          {[
            ["आलेले पक्षी", fmtNum(b.birdCount)],
            ["मृत पक्षी", fmtNum(stats.deaths)],
            ["एकूण अंडी", fmtNum(stats.eggs)],
            ["एकूण विक्री", fmtRupee(stats.revenue)],
            ["जमा", fmtRupee(stats.paid)],
            ["खरेदी खर्च", fmtRupee(stats.purchaseCost)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{t(label ?? "")}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {b.note ? <p className="mt-3 break-words text-sm text-muted-foreground">{b.note}</p> : null}
        {meat && b.weights?.length ? (
          <div className="mt-3 border-t pt-2">
            <h4 className="text-sm font-semibold">{t("वजन नोंदी")}</h4>
            <ul className="divide-y">
              {b.weights.map((w, index) => (
                <li
                  key={`${w.date}-${index}`}
                  className="flex items-center justify-between gap-2 py-2 text-sm"
                >
                  <span>
                    {formatDate(w.date)} · {fmtNum(w.g)} {t("ग्रॅम")}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        guardBatch(() => open("weight", { batchId: b.id, editId: String(index) }))
                      }
                    >
                      {unlocked ? <Pencil /> : <Lock className="size-3.5" />}
                      {t("संपादित करा")}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={t("काढा")}
                      className="size-8 text-destructive/80 hover:bg-tint-rose hover:text-destructive"
                      onClick={() => guardBatch(() => setWeightIndexToDelete(index))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </details>
      <details className="pt-3">
        <summary className="cursor-pointer text-sm font-semibold">
          {t("बॅच व्यवस्थापन व इतर कामे")}
        </summary>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="soft"
            onClick={() => guardBatch(() => open("batch", { editId: b.id }))}
          >
            {unlocked ? <Pencil /> : <Lock className="size-3.5" />}
            {t("संपादित करा")}
          </Button>
          <Button
            size="sm"
            variant="soft"
            onClick={() =>
              guardBatch(() =>
                farm.updateBatch(b.id, { status: active ? "completed" : "active" }),
              )
            }
          >
            {unlocked ? active ? <CheckCheck /> : <RotateCcw /> : <Lock className="size-3.5" />}
            {t(active ? "बॅच पूर्ण करा" : "बॅच पुन्हा सुरू करा")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive hover:bg-tint-rose hover:text-destructive"
            onClick={() => guardBatch(() => setConfirmDeleteBatch(true))}
          >
            <Trash2 />
            {t("बॅच काढा")}
          </Button>
        </div>
      </details>

      <AlertDialog open={confirmDeleteBatch} onOpenChange={setConfirmDeleteBatch}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("ही नोंद नक्की काढायची का?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {b.name} · {t("बॅच काढायची? त्याची लसीकरण आठवणही जाईल.")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("रद्द")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                setConfirmDeleteBatch(false);
                farm.deleteBatch(b.id);
                toast.success(t("बॅच काढली"));
              }}
            >
              {t("काढा")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={weightIndexToDelete !== null}
        onOpenChange={(o) => !o && setWeightIndexToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("ही नोंद नक्की काढायची का?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {weightIndexToDelete !== null && b.weights?.[weightIndexToDelete]
                ? `${formatDate(b.weights[weightIndexToDelete]!.date)} · ${fmtNum(b.weights[weightIndexToDelete]!.g)} ${t("ग्रॅम")}`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("रद्द")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const idx = weightIndexToDelete;
                setWeightIndexToDelete(null);
                if (idx === null) return;
                const nextWeights = (b.weights ?? []).filter((_, i) => i !== idx);
                const latest = nextWeights.at(-1);
                farm.updateBatch(b.id, {
                  weights: nextWeights,
                  ...(latest ? { avgWeightG: latest.g } : {}),
                });
                toast.success(t("वजन नोंद काढली"));
              }}
            >
              {t("काढा")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={vaccineToDelete !== null}
        onOpenChange={(o) => !o && setVaccineToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("ही नोंद नक्की काढायची का?")}</AlertDialogTitle>
            <AlertDialogDescription>{vaccineToDelete?.name ?? ""}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("रद्द")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const target = vaccineToDelete;
                setVaccineToDelete(null);
                if (!target) return;
                farm.deleteVaccine(target.id);
              }}
            >
              {t("काढा")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}

export function Batches() {
  const d = useFarm();
  const { open } = useForms();
  const { unlocked, openUpgradePrompt } = useUpgradePrompt();
  const lang = useLang();
  const t = (text: string) => tr(text, lang);
  const [filter, setFilter] = useState<"active" | "completed" | "all">("active");
  const counts = batchCounts(d);
  const batches = filterBatches(d.batches, filter);
  return (
    <section className="min-w-0">
      <SectionHeader
        title={t("माझ्या बॅचेस")}
        right={
          <Button
            size="sm"
            onClick={() => {
              if (!unlocked) {
                openUpgradePrompt("batches");
                return;
              }
              open("batch");
            }}
          >
            {unlocked ? <Plus /> : <Lock className="size-3.5" />}
            {t("नवीन बॅच")}
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3" data-no-translate>
        <StatCard label={t("एकूण बॅचेस")} value={fmtNum(counts.total)} icon={Layers} tint="sky" />
        <StatCard
          label={t("सुरू असलेल्या बॅचेस")}
          value={fmtNum(counts.active)}
          icon={Bird}
          tint="green"
        />
        <StatCard
          label={t("पूर्ण झालेल्या बॅचेस")}
          value={fmtNum(counts.completed)}
          icon={CheckCheck}
          tint="amber"
        />
        <div>
          <StatCard
            label={t("बॅचमध्ये न जोडलेले पक्षी")}
            value={fmtNum(counts.looseBirds)}
            icon={Bird}
            tint="lilac"
          />
          <Button
            size="sm"
            variant="ghost"
            className="mt-1 w-full"
            onClick={() => {
              if (!unlocked) {
                openUpgradePrompt("batches");
                return;
              }
              open("loose");
            }}
          >
            {unlocked ? <Pencil /> : <Lock className="size-3.5" />}
            {t("बदला")}
          </Button>
        </div>
      </div>
      <div
        className="my-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
        role="tablist"
        aria-label={t("बॅच फिल्टर")}
        data-no-translate
      >
        {(
          [
            ["active", "सुरू"],
            ["completed", "पूर्ण"],
            ["all", "सर्व"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            role="tab"
            aria-selected={filter === value}
            variant={filter === value ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter(value)}
          >
            {t(label)}
          </Button>
        ))}
      </div>
      <div className="grid gap-4">
        {batches.length ? (
          batches.map((b) => <BatchCard key={b.id} batch={b} />)
        ) : (
          <EmptyNote>{t("या यादीत बॅच नाही.")}</EmptyNote>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        {t("बॅच पूर्ण केल्याने जुन्या नोंदी कधीही पुसल्या जात नाहीत.")}
      </p>
    </section>
  );
}
