"use client";

// Origin UI (coss ui) particle p-radio-group-10 — @coss/p-radio-group-10 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PRadioGroup10`: the proof page imports it by
// name); each palette's literal hex swatches → three of the theme's colour roles (chart, code and status roles: a theme
// preview paints only with the theme); swatch dots `rounded-4xl` → `rounded-4xl`; `rounded-full` pills and dots →
// `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { RadioGroup, RadioPrimitive } from "@foundry/catalog/components/origin/radio-group";
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@foundry/catalog/components/origin/tooltip";

const palettes = [
  { label: "Mono", value: "mono", colors: ["var(--foreground)", "var(--muted-foreground)", "var(--muted)"] },
  {
    label: "Porcelain",
    value: "porcelain",
    colors: ["var(--code-comment)", "var(--border-strong)", "var(--muted-foreground)"],
  },
  { label: "Ember", value: "ember", colors: ["var(--destructive)", "var(--code-number)", "var(--warning)"] },
  { label: "Terra", value: "terra", colors: ["var(--code-number)", "var(--destructive)", "var(--muted-foreground)"] },
  { label: "Rosé", value: "rose", colors: ["var(--code-keyword)", "var(--destructive)", "var(--warning)"] },
  { label: "Dusk", value: "dusk", colors: ["var(--code-number)", "var(--code-keyword)", "var(--info)"] },
  {
    label: "Orchard",
    value: "orchard",
    colors: ["var(--success)", "var(--code-string)", "var(--chart-3)"],
  },
  {
    label: "Petrol",
    value: "petrol",
    colors: ["var(--info)", "var(--code-number)", "var(--warning)"],
  },
  {
    label: "Lagoon",
    value: "lagoon",
    colors: ["var(--info)", "var(--success)", "var(--code-string)"],
  },
  {
    label: "Borealis",
    value: "borealis",
    colors: ["var(--success)", "var(--info)", "var(--code-keyword)"],
  },
  {
    label: "Cobalt",
    value: "cobalt",
    colors: ["var(--primary)", "var(--info)", "var(--chart-1)"],
  },
  { label: "Iris", value: "iris", colors: ["var(--code-keyword)", "var(--highlight)", "var(--chart-2)"] },
];

export default function Particle() {
  return (
    <fieldset className="w-full space-y-3">
      <legend className="font-medium text-sm">Color palette</legend>
      <TooltipProvider>
        <RadioGroup
          aria-label="Color palette"
          className="grid grid-cols-4 gap-2"
          defaultValue="dusk"
        >
          {palettes.map((palette) => (
            <Tooltip key={palette.value} disableHoverablePopup>
              <TooltipTrigger
                render={
                  <RadioPrimitive.Root
                    aria-label={palette.label}
                    value={palette.value}
                    className="flex items-center justify-center rounded-lg border p-2.5 outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-[checked]:border-primary/48 data-[checked]:bg-accent/50"
                  />
                }
              >
                <span aria-hidden="true" className="flex shrink-0 -space-x-1">
                  {palette.colors.map((color) => (
                    <span
                      key={color}
                      className="size-4 rounded-4xl ring-1 ring-background"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
              </TooltipTrigger>
              <TooltipPopup>{palette.label}</TooltipPopup>
            </Tooltip>
          ))}
        </RadioGroup>
      </TooltipProvider>
    </fieldset>
  );
}

export { Particle as PRadioGroup10 };
