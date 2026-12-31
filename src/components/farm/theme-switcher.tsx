import { Moon, Palette, Sun, SunMoon } from "lucide-react";
import { Panel } from "@/components/farm/ui-bits";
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
  return (
    <Panel className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-tint-green text-tint-green-ink">
          <Palette className="size-4" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-sm font-bold leading-tight text-foreground">
            ॲप थीम व रंग
          </h3>
          <p className="text-xs leading-tight text-muted-foreground">
            मिक्स · लाइट · डार्क
          </p>
        </div>
      </div>
      <ThemeSegmentedControl className="w-full sm:w-[270px] shrink-0" />
    </Panel>
  );
}
