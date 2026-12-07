"use client";

// Kibo UI Theme Switcher — installed with shadcn@4.21.0 from @kibo-ui/theme-switcher (MIT). Foundry port
// (foundry-mnp):
//   - Radix's useControllableState → the catalog's hooks/use-controllable-state (no Radix in the catalog).
//   - The sliding marker's layoutId is per switcher (useId): upstream's one shared "activeTheme" id made two switchers
//     on a page (the studio's two panes) hand the marker back and forth.
//   - lucide icons → the catalog Icon (functional: each button is labelled by its glyph); each button is a radio of a
//     radiogroup with aria-checked, so the choice is announced.
//   - Corners: the track's and marker's `rounded-full` → `rounded-4xl` (the ladder's top step).
import { motion } from "motion/react";
import { useCallback, useEffect, useId, useState } from "react";
import { Icon, type IconGlyph } from "@foundry/catalog/components/icon";
import { useControllableState } from "@foundry/catalog/hooks/use-controllable-state";
import { cn } from "@foundry/catalog/lib/utils";

const themes: { key: "system" | "light" | "dark"; icon: IconGlyph; label: string }[] = [
  {
    key: "system",
    icon: "monitor",
    label: "System theme",
  },
  {
    key: "light",
    icon: "sun",
    label: "Light theme",
  },
  {
    key: "dark",
    icon: "moon",
    label: "Dark theme",
  },
];

export type ThemeSwitcherProps = {
  value?: "light" | "dark" | "system";
  onChange?: (theme: "light" | "dark" | "system") => void;
  defaultValue?: "light" | "dark" | "system";
  className?: string;
};

export const ThemeSwitcher = ({
  value,
  onChange,
  defaultValue = "system",
  className,
}: ThemeSwitcherProps) => {
  const [theme, setTheme] = useControllableState({
    defaultProp: defaultValue,
    prop: value,
    onChange,
  });
  const [mounted, setMounted] = useState(false);
  const markerId = useId();

  const handleThemeClick = useCallback(
    (themeKey: "light" | "dark" | "system") => {
      setTheme(themeKey);
    },
    [setTheme]
  );

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div
      aria-label="Theme"
      className={cn(
        "relative isolate flex h-8 rounded-4xl bg-background p-1 ring-1 ring-border",
        className
      )}
      role="radiogroup"
    >
      {themes.map(({ key, icon, label }) => {
        const isActive = theme === key;

        return (
          <button
            aria-checked={isActive}
            aria-label={label}
            className="relative h-6 w-6 rounded-4xl"
            key={key}
            onClick={() => handleThemeClick(key)}
            role="radio"
            type="button"
          >
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-4xl bg-secondary"
                layoutId={`activeTheme-${markerId}`}
                transition={{ type: "spring", duration: 0.5 }}
              />
            )}
            <Icon
              name={icon}
              className={cn(
                "relative z-10 m-auto h-4 w-4",
                isActive ? "text-foreground" : "text-muted-foreground"
              )}
              data-foundry-icon="functional"
            />
          </button>
        );
      })}
    </div>
  );
};
