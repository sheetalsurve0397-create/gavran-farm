import {
  Banknote,
  Bird,
  Building2,
  Egg,
  Pencil,
  Save,
  Wheat,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { eggStock, totalBirds } from "@/lib/farm/calc";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { displayFarmType, FARM_TYPE_OPTIONS, type FarmType } from "@/lib/farm/types";
import { useLang } from "@/lib/i18n";

const numOrZero = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

/** "माझ्या फार्मची माहिती" card with Farm Type, live stock, opening balances, and Edit/Correction modal. */
export function FarmProfileCard() {
  const d = useFarm();
  const lang = useLang();
  const [open, setOpen] = useState(false);

  const [farmName, setFarmName] = useState(d.settings.farmName);
  const [ownerName, setOwnerName] = useState(d.settings.ownerName);
  const [village, setVillage] = useState(d.settings.village);
  const [phone, setPhone] = useState(d.settings.phone);
  const [upiId, setUpiId] = useState(d.settings.upiId);
  const [farmType, setFarmType] = useState<FarmType>(
    displayFarmType(d.settings.farmType) as FarmType,
  );
  const [openingBirds, setOpeningBirds] = useState(String(d.settings.openingBirds ?? 0));
  const [openingEggs, setOpeningEggs] = useState(String(d.settings.openingEggs ?? 0));
  const [openingFeedKg, setOpeningFeedKg] = useState(String(d.settings.openingFeedKg ?? 0));
  const [openingCash, setOpeningCash] = useState(String(d.settings.openingCash ?? 0));
  const [openingBank, setOpeningBank] = useState(String(d.settings.openingBank ?? 0));
  const [reason, setReason] = useState("");

  const openEditor = () => {
    setFarmName(d.settings.farmName);
    setOwnerName(d.settings.ownerName);
    setVillage(d.settings.village);
    setPhone(d.settings.phone);
    setUpiId(d.settings.upiId);
    setFarmType(displayFarmType(d.settings.farmType) as FarmType);
    setOpeningBirds(String(d.settings.openingBirds ?? 0));
    setOpeningEggs(String(d.settings.openingEggs ?? 0));
    setOpeningFeedKg(String(d.settings.openingFeedKg ?? 0));
    setOpeningCash(String(d.settings.openingCash ?? 0));
    setOpeningBank(String(d.settings.openingBank ?? 0));
    setReason("");
    setOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextOpeningBirds = numOrZero(openingBirds);
    const nextOpeningEggs = numOrZero(openingEggs);
    const nextOpeningFeedKg = numOrZero(openingFeedKg);
    const nextOpeningCash = numOrZero(openingCash);
    const nextOpeningBank = numOrZero(openingBank);

    const balanceChanged =
      nextOpeningBirds !== (d.settings.openingBirds ?? 0) ||
      nextOpeningEggs !== (d.settings.openingEggs ?? 0) ||
      nextOpeningFeedKg !== (d.settings.openingFeedKg ?? 0) ||
      nextOpeningCash !== (d.settings.openingCash ?? 0) ||
      nextOpeningBank !== (d.settings.openingBank ?? 0);

    farm.updateSettings({
      farmName: farmName.trim() || "माझा पोल्ट्री फार्म",
      ownerName: ownerName.trim(),
      village: village.trim(),
      phone: phone.trim(),
      upiId: upiId.trim(),
      farmType,
      openingBirds: nextOpeningBirds,
      openingEggs: nextOpeningEggs,
      openingFeedKg: nextOpeningFeedKg,
      openingCash: nextOpeningCash,
      openingBank: nextOpeningBank,
    });

    if (balanceChanged || reason.trim()) {
      farm.logCorrection(
        "FARM-PROFILE",
        "फार्म माहिती / सुरुवातीची शिल्लक",
        "edit",
        reason.trim() || "फार्म माहिती किंवा सुरुवातीची शिल्लक दुरुस्त केली",
      );
    }

    setOpen(false);
    toast.success("फार्मची माहिती व सुरुवातीची शिल्लक जतन झाली");
  };

  const curBirds = Math.max(0, totalBirds(d));
  const curEggs = Math.max(0, eggStock(d));
  const opBirds = d.settings.openingBirds ?? 0;
  const opEggs = d.settings.openingEggs ?? 0;
  const opFeed = d.settings.openingFeedKg ?? 0;
  const opCash = d.settings.openingCash ?? 0;
  const opBank = d.settings.openingBank ?? 0;

  return (
    <Panel>
      <SectionHeader
        title="माझ्या फार्मची माहिती"
        sub={`${d.settings.farmName || "माझा पोल्ट्री फार्म"} · ${displayFarmType(d.settings.farmType)}`}
        right={
          <Button type="button" size="sm" variant="soft" onClick={openEditor}>
            <Pencil className="size-3.5" />
            <span>माहिती संपादित करा / दुरुस्ती करा</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-primary/20 bg-tint-green/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Bird className="size-3.5 text-primary" />
            <span>सध्याचे पक्षी</span>
          </div>
          <div className="mt-1 font-display text-xl font-extrabold tabular-nums text-primary">
            {fmtNum(curBirds)}
          </div>
        </div>
        <div className="rounded-2xl border border-gold/40 bg-tint-amber/40 p-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Egg className="size-3.5 text-tint-amber-ink" />
            <span>सध्याची अंडी</span>
          </div>
          <div className="mt-1 font-display text-xl font-extrabold tabular-nums text-foreground">
            {fmtNum(curEggs)}
          </div>
        </div>
        <div className="rounded-2xl border bg-background p-3">
          <div className="text-xs text-muted-foreground">सुरुवातीचे पक्षी</div>
          <div className="mt-1 font-display text-lg font-bold tabular-nums text-foreground">
            {fmtNum(opBirds)}
          </div>
        </div>
        <div className="rounded-2xl border bg-background p-3">
          <div className="text-xs text-muted-foreground">सुरुवातीची अंडी</div>
          <div className="mt-1 font-display text-lg font-bold tabular-nums text-foreground">
            {fmtNum(opEggs)}
          </div>
        </div>
        <div className="rounded-2xl border bg-background p-3">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Wheat className="size-3.5 text-primary" />
            <span>सुरुवातीचे खाद्य (kg)</span>
          </div>
          <div className="mt-1 font-display text-lg font-bold tabular-nums text-foreground">
            {fmtKg(opFeed, lang)}
          </div>
        </div>
        <div className="rounded-2xl border bg-background p-3">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Banknote className="size-3.5 text-primary" />
            <span>सुरुवातीची रोख रक्कम</span>
          </div>
          <div className="mt-1 font-display text-lg font-bold tabular-nums text-foreground">
            {fmtRupee(opCash)}
          </div>
        </div>
        <div className="col-span-2 rounded-2xl border bg-background p-3 sm:col-span-1 lg:col-span-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Building2 className="size-3.5 text-primary" />
            <span>सुरुवातीची बँक / UPI रक्कम</span>
          </div>
          <div className="mt-1 font-display text-lg font-bold tabular-nums text-foreground">
            {fmtRupee(opBank)}
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-xl font-extrabold text-primary">
              माहिती संपादित करा / दुरुस्ती करा
            </DialogTitle>
            <DialogDescription>
              फार्मचा प्रकार, संपर्क माहिती आणि सुरुवातीची शिल्लक अद्ययावत करा.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-3">
            <label className="grid gap-1">
              <span className="text-sm font-semibold">फार्मचा प्रकार</span>
              <select
                className="field"
                value={farmType}
                onChange={(e) => setFarmType(e.target.value as FarmType)}
              >
                {FARM_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="text-sm font-semibold">फार्मचे नाव</span>
                <input
                  className="field"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm font-semibold">मालकाचे नाव</span>
                <input
                  className="field"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm font-semibold">गाव / पत्ता</span>
                <input
                  className="field"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm font-semibold">मोबाईल नंबर</span>
                <input
                  className="field"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
            </div>
            <label className="grid gap-1">
              <span className="text-sm font-semibold">UPI ID (ऐच्छिक)</span>
              <input
                className="field"
                placeholder="उदा. name@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </label>

            <div className="rounded-2xl border bg-muted/40 p-3">
              <div className="mb-2 text-xs font-bold text-primary">
                सुरुवातीची शिल्लक (Opening Balances)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="grid gap-1">
                  <span className="text-xs font-semibold">सुरुवातीचे पक्षी</span>
                  <input
                    className="field"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={openingBirds}
                    onChange={(e) => setOpeningBirds(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-semibold">सुरुवातीची अंडी</span>
                  <input
                    className="field"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={openingEggs}
                    onChange={(e) => setOpeningEggs(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-semibold">सुरुवातीचे खाद्य (kg)</span>
                  <input
                    className="field"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={openingFeedKg}
                    onChange={(e) => setOpeningFeedKg(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-semibold">सुरुवातीची रोख रक्कम (₹)</span>
                  <input
                    className="field"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={openingCash}
                    onChange={(e) => setOpeningCash(e.target.value)}
                  />
                </label>
                <label className="col-span-2 grid gap-1">
                  <span className="text-xs font-semibold">सुरुवातीची बँक / UPI रक्कम (₹)</span>
                  <input
                    className="field"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={openingBank}
                    onChange={(e) => setOpeningBank(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <label className="grid gap-1">
              <span className="text-xs font-semibold">दुरुस्तीचे कारण (ऐच्छिक)</span>
              <input
                className="field"
                placeholder="उदा. सुरुवातीची मोजणी अद्ययावत केली"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                रद्द
              </Button>
              <Button type="submit">
                <Save className="size-4" />
                जतन करा
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Panel>
  );
}
