import { CalendarDays, MapPin } from "lucide-react";
import banner from "@/assets/farm-banner.webp";
import { formatMonthYear } from "@/lib/farm/dates";
import { useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";

export function FarmBanner() {
  const d = useFarm();
  const today = useToday();
  return (
    <section className="relative overflow-hidden rounded-3xl shadow-card animate-rise">
      <img src={banner} alt="गावरान कोंबड्यांचा फार्म" className="absolute inset-0 h-full w-full object-cover object-right" width={1200} height={800} />
      <div className="absolute inset-0 bg-banner-fade" />
      <div className="relative px-5 pb-6 pt-5 text-primary-foreground">
        <p className="text-xs font-semibold text-gold"><span className="uppercase tracking-[0.25em]">GavRanFarm</span> · खाजगी फार्म</p>
        <h1 className="mt-2 max-w-[75%] font-display text-[1.9rem] font-extrabold leading-tight">{d.settings.farmName}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-primary-foreground/90">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" />
            {d.settings.village || "गाव निवडलेले नाही"}
          </span>
          <span className="inline-flex min-w-[5.5rem] items-center gap-1.5">
            <CalendarDays className="size-4" />
            {today ? formatMonthYear(today) : "\u00a0"}
          </span>
        </div>
        <span className="mt-3 inline-block rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1 text-xs">
          गावरान पोल्ट्री व्यवस्थापन
        </span>
      </div>
      <div className="relative h-1 bg-gold" />
    </section>
  );
}
