// Origin UI (coss ui) particle p-select-12 — @coss/p-select-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSelect12`: the proof page imports it by
// name) only.
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@foundry/catalog/components/origin/select";

const items = [
  { disabled: false, label: "Next.js", value: "next" },
  { disabled: false, label: "Vite", value: "vite" },
  { disabled: true, label: "Astro (coming soon)", value: "astro" },
  { disabled: true, label: "Remix (coming soon)", value: "remix" },
  { disabled: false, label: "Nuxt", value: "nuxt" },
];

export default function Particle() {
  return (
    <Select aria-label="Select framework" defaultValue="next" items={items}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        {items.map(({ disabled, label, value }) => (
          <SelectItem disabled={disabled} key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export { Particle as PSelect12 };
