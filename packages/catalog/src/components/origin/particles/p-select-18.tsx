"use client";

// Origin UI (coss ui) particle p-select-18 — @coss/p-select-18 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSelect18`: the proof page imports it by
// name) only.
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@foundry/catalog/components/origin/select";

const items = [
  {
    description: "Ideal for individuals",
    label: "Standard Plan",
    value: "standard",
  },
  { description: "For professional users", label: "Pro Plan", value: "pro" },
  {
    description: "Built for large teams",
    label: "Enterprise Plan",
    value: "enterprise",
  },
];

export default function Particle() {
  return (
    <Select
      aria-label="Select plan"
      defaultValue={items[1]}
      itemToStringValue={(item) => item.value}
    >
      <SelectTrigger>
        <SelectValue>
          {(item) => <span className="truncate">{item.label}</span>}
        </SelectValue>
      </SelectTrigger>
      <SelectPopup alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item}>
            <span className="flex flex-col">
              <span className="truncate">{item.label}</span>
              <span className="truncate text-muted-foreground text-xs">
                {item.description}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export { Particle as PSelect18 };
