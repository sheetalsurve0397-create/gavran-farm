import { Link } from "@tanstack/react-router";
import { CloudCheck, CloudOff, LogIn, LogOut, RefreshCw } from "lucide-react";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSyncState } from "@/lib/farm/cloud-sync";

const LABEL = {
  syncing: "जतन होत आहे…",
  saved: "सर्व नोंदी खात्यात सुरक्षित जतन",
  offline: "इंटरनेट नाही — नंतर आपोआप जतन होईल",
  error: "जतन करता आले नाही — पुन्हा प्रयत्न होईल",
} as const;

export function AccountSync() {
  const s = useSyncState();
  if (s.status === "signed-out") {
    return (
      <Panel>
        <SectionHeader title="माझे खाते" sub="लॉगिन केल्यावर सर्व नोंदी कायमच्या तुमच्या खात्यात जतन होतात" />
        <Button asChild size="xl" className="w-full">
          <Link to="/auth" onClick={() => sessionStorage.setItem("gavranfarm:after-login", "/more")}><LogIn />लॉगिन / नवीन खाते</Link>
        </Button>
      </Panel>
    );
  }
  const Icon = s.status === "saved" ? CloudCheck : s.status === "syncing" ? RefreshCw : CloudOff;
  return (
    <Panel>
      <SectionHeader title="माझे खाते" sub={s.email ?? ""} />
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Icon className="size-4 shrink-0" />{LABEL[s.status]}</div>
      <Button variant="ghost" className="w-full" onClick={() => void supabase.auth.signOut()}><LogOut />बाहेर पडा</Button>
    </Panel>
  );
}
