"use client";

// Origin UI (coss ui) particle p-select-24 — @coss/p-select-24 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSelect24`: the proof page imports it by
// name); each palette's literal hex swatches → three of the theme's colour roles (chart, code and status roles: a theme
// preview paints only with the theme); swatch dots `rounded-4xl` → `rounded-4xl`; `rounded-full` pills and dots →
// `rounded-4xl` (the radius ladder's top step: square in a square theme).
import {
  Select,
  SelectItem,
  SelectLabel,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@foundry/catalog/components/origin/select";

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
    <Select
      defaultValue={palettes[5]}
      items={palettes}
      itemToStringValue={(palette) => palette.value}
    >
      <SelectLabel>Color palette</SelectLabel>
      <SelectTrigger>
        <SelectValue>
          {(palette: (typeof palettes)[number]) => (
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="flex shrink-0 -space-x-1">
                {palette.colors.map((color) => (
                  <span
                    key={color}
                    className="size-4 rounded-4xl ring-1 ring-background"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
              <span className="truncate">{palette.label}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectPopup>
        {palettes.map((palette) => (
          <SelectItem key={palette.value} value={palette}>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="flex shrink-0 -space-x-1">
                {palette.colors.map((color) => (
                  <span
                    key={color}
                    className="size-4 rounded-4xl ring-1 ring-background"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
              {palette.label}
            </span>
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export { Particle as PSelect24 };
