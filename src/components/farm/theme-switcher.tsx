import { Check, Moon, Palette, Sun, SunMoon } from "lucide-react";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { setTheme, THEMES, useTheme, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

const THEME_ICON: Record<ThemeMode, typeof Sun> = {
  mix: SunMoon,
  light: Sun,
  dark: Moon,
};

export function ThemeSegmentedControl({ className }: { className?: string }) {
  const theme = useTheme();
  return (
    <div
      role="group"
      aria-label="ॲप थीम निवडा"
      className={cn(
        "grid grid-cols-3 gap-1 rounded-xl border border-border bg-muted p-1",
        className,
      )}
    >
      {THEMES.map((item) => {
        const Icon = THEME_ICON[item.id];
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(item.id)}
            className={cn(
              "inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-bold transition-colors",
              active
                ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5 shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ThemeSelectorCard() {
  const theme = useTheme();
  return (
    <Panel>
      <SectionHeader
        title="ॲप थीम व रंग"
        sub="तुमच्या सोयीनुसार मिक्स, लाइट किंवा डार्क मोड निवडा"
        right={<Palette className="size-4 text-primary" />}
      />
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {THEMES.map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTheme(item.id)}
              className={cn(
                "flex flex-col gap-2.5 rounded-2xl border p-3 text-left transition-colors",
                active
                  ? "border-primary bg-tint-green/60 ring-1 ring-primary/30"
                  : "border-card-line bg-background hover:bg-muted",
              )}
            >
              <div
                aria-hidden="true"
                className="flex h-12 w-full overflow-hidden rounded-xl border border-black/10"
              >
                <div className="h-full w-1/3" style={{ backgroundColor: item.swatchChrome }} />
                <div
                  className="flex h-full flex-1 flex-col justify-between p-2"
                  style={{ backgroundColor: item.swatchCanvas }}
                >
                  <div
                    className="h-2 w-10 rounded-full"
                    style={{ backgroundColor: item.swatchAccent }}
                  />
                  <div
                    className="h-1.5 w-14 rounded-full opacity-35"
                    style={{ backgroundColor: item.id === "dark" ? "#EEF3EF" : "#14231F" }}
                  />
                </div>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-foreground">{item.label}</div>
                  <div className="text-xs leading-snug text-muted-foreground">{item.desc}</div>
                </div>
                {active ? (
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3.5" strokeWidth={2.5} />
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
