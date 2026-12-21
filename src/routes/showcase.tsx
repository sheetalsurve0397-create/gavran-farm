import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ImagePlus, LogIn, Mail, MapPin, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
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
import { supabase } from "@/integrations/supabase/client";
import { useFarm } from "@/lib/farm/store";
import { listGalleryPhotos } from "@/lib/site/gallery.functions";

const DESC = "GavRan Farm फार्मचे फोटो, ऑर्डर चौकशी, पत्ता आणि WhatsApp संपर्क.";
export const Route = createFileRoute("/showcase")({
  head: () => ({
    meta: [
      { title: "फार्म झलक व संपर्क | GavRan Farm" },
      { name: "description", content: DESC },
      { property: "og:title", content: "फार्म झलक व संपर्क | GavRan Farm" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Showcase,
});

const BUCKET = "farm-gallery";

const loadPhotos = () => listGalleryPhotos();

function useIsOwner() {
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      setOwner(ok === true);
    });
  }, []);
  return owner;
}

function Showcase() {
  const d = useFarm();
  const qc = useQueryClient();
  const owner = useIsOwner();
  const photos = useQuery({ queryKey: ["farm-gallery"], queryFn: loadPhotos });
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", village: "", item: "अंडी", qty: "", note: "" });
  const list = photos.data ?? [];
  const cur = list.length ? list[idx % list.length] : undefined;
  const contactPhone = d.settings.phone.replace(/\D/g, "").slice(-10) || "9185266472";
  const wa = `91${contactPhone}`;

  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % list.length), 4000);
    return () => clearInterval(t);
  }, [list.length]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const ext = f.name.split(".").pop() ?? "jpg";
        const { error } = await supabase.storage.from(BUCKET).upload(`${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`, f, { contentType: f.type });
        if (error) throw error;
      }
      toast.success("फोटो जोडले");
      await qc.invalidateQueries({ queryKey: ["farm-gallery"] });
    } catch {
      toast.error("फोटो जोडता आले नाहीत");
    } finally {
      setBusy(false);
    }
  }

  async function confirmRemove(name: string) {
    const { error } = await supabase.storage.from(BUCKET).remove([name]);
    if (error) toast.error("फोटो काढता आला नाही");
    else await qc.invalidateQueries({ queryKey: ["farm-gallery"] });
  }

  const inquiryMsg = `नमस्कार GavRan Farm,\nनाव: ${form.name}\nगाव: ${form.village}\nमागणी: ${form.item} ${form.qty}\n${form.note}`;
  const inquiryUrl = `https://wa.me/${wa}?text=${encodeURIComponent(inquiryMsg)}`;
  const canSendInquiry = form.name.trim().length > 0;

  const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm";
  return (
    <div className="grid gap-5">
      <PageTitle title="फार्म झलक व संपर्क" sub="आमच्या फार्मचे फोटो आणि ऑर्डर" />

      <Panel>
        <SectionHeader title="फार्म झलक" />
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
          {cur ? (
            <img src={cur.url} alt="फार्म फोटो" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-sm text-muted-foreground">{photos.isLoading ? "…" : "अजून फोटो नाहीत"}</div>
          )}
          {list.length > 1 ? (
            <>
              <button type="button" aria-label="मागील" onClick={() => setIdx((i) => (i - 1 + list.length) % list.length)} className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-card/80"><ChevronLeft /></button>
              <button type="button" aria-label="पुढील" onClick={() => setIdx((i) => (i + 1) % list.length)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-card/80"><ChevronRight /></button>
            </>
          ) : null}
          {owner && cur ? (
            <button type="button" aria-label="फोटो काढा" onClick={() => setPhotoToDelete(cur.name)} className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-card/90 text-destructive"><Trash2 className="size-4" /></button>
          ) : null}
        </div>
        {owner ? (
          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-secondary py-2.5 text-sm font-semibold text-primary">
            <ImagePlus className="size-4" />{busy ? "जोडत आहे…" : "फोटो जोडा"}
            <input type="file" accept="image/*" multiple className="hidden" disabled={busy} onChange={(e) => void upload(e.target.files)} />
          </label>
        ) : null}
      </Panel>

      <Panel>
        <SectionHeader title="ऑर्डर चौकशी" sub="माहिती भरा, WhatsApp वर पाठवली जाईल" />
        <div className="grid gap-2.5">
          <input required className={input} placeholder="तुमचे नाव" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="गाव / शहर" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <select className={input} value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })}>
              <option>अंडी</option><option>पक्षी</option><option>कोंबडी खत</option>
            </select>
            <input className={input} inputMode="numeric" placeholder="संख्या" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
          </div>
          <textarea className="min-h-20 rounded-xl border bg-background p-3 text-sm" placeholder="संदेश" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          {canSendInquiry ? (
            <Button asChild>
              <a href={inquiryUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle />
                चौकशी पाठवा
              </a>
            </Button>
          ) : (
            <Button type="button" onClick={() => toast.error("कृपया तुमचे नाव लिहा")}>
              <MessageCircle />
              चौकशी पाठवा
            </Button>
          )}
        </div>
      </Panel>

      <Panel>
        <SectionHeader title="संपर्क" />
        <div className="grid gap-3 text-sm">
          <div className="flex gap-2">
            <MapPin className="size-5 shrink-0 text-primary" />
            <span>{d.settings.village || "मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा"}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button asChild><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp संदेश</a></Button>
            <Button variant="soft" asChild><a href={`tel:${contactPhone}`}><Phone />{contactPhone}</a></Button>
          </div>
          <a href="mailto:support@gavranfarm.in" className="flex gap-2 font-semibold text-primary"><Mail className="size-5 shrink-0" />support@gavranfarm.in</a>
          <Button variant="ghost" asChild><Link to="/auth"><LogIn />फार्म लॉगिन</Link></Button>
        </div>
      </Panel>

      <AlertDialog open={photoToDelete != null} onOpenChange={(open) => !open && setPhotoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>हा फोटो काढायचा?</AlertDialogTitle>
            <AlertDialogDescription>हा फोटो गॅलरीमधून कायमचा काढला जाईल.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const name = photoToDelete;
                setPhotoToDelete(null);
                if (name) void confirmRemove(name);
              }}
            >
              काढा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
