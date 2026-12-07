"use client";

// Origin UI (coss ui) particle p-select-14 — @coss/p-select-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSelect14`: the proof page imports it by
// name); Tailwind palette status hues → the status roles (success, warning, destructive, info); `rounded-full` pills
// and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@foundry/catalog/components/origin/select";

const items = [
  { color: "bg-success", label: "Completed", value: "completed" },
  { color: "bg-info", label: "In Progress", value: "in-progress" },
  { color: "bg-warning", label: "Pending", value: "pending" },
  { color: "bg-gray-500", label: "Cancelled", value: "cancelled" },
  { color: "bg-destructive", label: "Failed", value: "failed" },
];

export default function Particle() {
  return (
    <Select
      aria-label="Select status"
      defaultValue={items[0]}
      itemToStringValue={(item) => item.value}
    >
      <SelectTrigger>
        <SelectValue>
          {(item) => (
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`size-2 rounded-4xl ${item.color}`}
              />
              <span className="truncate">{item.label}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value} value={item}>
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`size-2 rounded-4xl ${item.color}`}
              />
              <span className="truncate">{item.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export { Particle as PSelect14 };
