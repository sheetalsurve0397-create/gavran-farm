import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { tr, useLang } from "@/lib/i18n";

export function EggChart({ data }: { data: { label: string; eggs: number }[] }) {
  const lang = useLang();
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" />
          <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} stroke="var(--muted-foreground)" />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            formatter={(v) => [v, tr("अंडी", lang)]}
            contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }}
          />
          <Bar dataKey="eggs" radius={[8, 8, 4, 4]} fill="var(--chart-2)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
