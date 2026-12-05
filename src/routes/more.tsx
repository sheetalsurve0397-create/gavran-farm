import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, FlaskConical, Images, RotateCcw, Save, Tag, Upload } from "lucide-react";
import { UserGuide } from "@/components/site/user-guide";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AccountSync } from "@/components/farm/account-sync";
import { Batches } from "@/components/farm/batches";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { todayStr } from "@/lib/farm/dates";
import { farm, useFarm } from "@/lib/farm/store";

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
      <SectionHeader title="डेटा बॅकअप" sub="नोंदी या फोनमध्ये आणि लॉगिन असल्यास तुमच्या खात्यात साठवल्या जातात." />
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
      <AccountSync />
      <div className="grid grid-cols-2 gap-2">
        <Button asChild variant="soft"><Link to="/showcase"><Images />फार्म झलक</Link></Button>
        <Button asChild variant="soft"><Link to="/lab"><FlaskConical />फार्म लॅब</Link></Button>
        <Button asChild variant="soft"><Link to="/plans"><Tag />प्लॅन्स आणि ई-बुक</Link></Button>
        <UserGuide className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-secondary px-3 text-sm font-semibold text-primary" />
      </div>
      <Batches />
      <SettingsForm />
      <Backup />
      <p className="text-center text-xs text-muted-foreground">GavRanFarm · इंटरनेट नसतानाही चालते</p>
    </div>
  );
}
