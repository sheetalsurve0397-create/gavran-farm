import { Pencil } from "lucide-react";
import banner from "@/assets/gavranfarm_banner.webp.asset.json";
import { useFarm } from "@/lib/farm/store";
import { useForms } from "./forms-context";

/*
 * The hero is the farm's own banner artwork. The phone box and the owner-name
 * line printed on it are covered by live, editable overlays positioned in
 * percentages of the image, with text sized in container units so they scale
 * with the banner.
 */
export function FarmBanner() {
  const d = useFarm();
  const { open } = useForms();
  const owner = d.settings.ownerName;
  return (
    <section className="@container relative overflow-hidden rounded-3xl shadow-card animate-rise">
      <img
        src={banner.url}
        alt="GavRan Farm - Desi • Fresh • Healthy, शुद्ध गावरान कुक्कुटपालन व्यवस्थापन"
        width={1376}
        height={768}
        className="block h-auto w-full"
      />
      <button
        type="button"
        onClick={() => open("owner")}
        aria-label="मोबाईल नंबर बदला"
        className="absolute left-[65%] right-[4.9%] top-[81.3%] bottom-[8.4%] flex items-center justify-center rounded-[1.4cqw] border-[0.3cqw] border-gold bg-banner-green px-[1cqw] text-[3cqw] font-bold text-primary-foreground"
      >
        <span className="truncate">मो. नं. {d.settings.phone || "—"}</span>
      </button>
      <button
        type="button"
        onClick={() => open("owner")}
        aria-label="मालकाचे नाव बदला"
        className="absolute left-[65%] right-[4.9%] top-[92%] bottom-[0.8%] flex items-center justify-center gap-[0.8cqw] rounded-[1cqw] bg-banner-green px-[1cqw] text-[2.2cqw] font-semibold text-primary-foreground"
      >
        <span className="truncate">{owner || "मालकाचे नाव (Owner Name)"}</span>
        <Pencil className="size-[2.2cqw] shrink-0 text-gold" />
      </button>
    </section>
  );
}
