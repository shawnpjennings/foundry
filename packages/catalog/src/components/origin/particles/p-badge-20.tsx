"use client";

// Origin UI (coss ui) particle p-badge-20 — @coss/p-badge-20 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge20`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  const [isActive, setIsActive] = useState(true);

  if (!isActive) return null;

  return (
    <Badge className="gap-0">
      Removable
      <button
        className="-my-px -ms-px -me-1.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[inherit] p-0 text-primary-foreground/60 outline-none transition-[color,box-shadow] hover:text-primary-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onClick={() => setIsActive(false)}
        type="button"
      >
        <Icon name="x" data-foundry-icon="functional" aria-hidden="true" />
      </button>
    </Badge>
  );
}

export { Particle as PBadge20 };
