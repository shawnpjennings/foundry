"use client";

// Origin UI (coss ui) particle p-badge-19 — @coss/p-badge-19 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge19`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useId } from "react";
import { Badge } from "@foundry/catalog/components/origin/badge";
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";

export default function Particle() {
  const id = useId();
  return (
    <Badge className="relative outline-none has-focus-visible:border-ring has-data-[unchecked]:bg-muted has-data-[unchecked]:text-muted-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
      <Checkbox className="peer hidden" defaultChecked id={id} />
      <Icon name="check" data-foundry-icon="functional"
        aria-hidden="true"
        className="hidden peer-data-[checked]:block"
      />
      <label
        className="cursor-pointer select-none after:absolute after:inset-0"
        htmlFor={id}
      >
        Selectable
      </label>
    </Badge>
  );
}

export { Particle as PBadge19 };
