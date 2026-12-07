"use client";

// Origin UI (coss ui) particle p-button-26 — @coss/p-button-26 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton26`: the proof page imports it by
// name); lucide icons → the catalog's Icon; Tailwind palette status hues → the status roles (success, warning,
// destructive, info).
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  const [isStarred, setIsStarred] = useState(false);
  const count = isStarred ? 730 : 729;

  return (
    <Button onClick={() => setIsStarred(!isStarred)}>
      <Icon name={isStarred ? "star-filled" : "star"} data-foundry-icon="decorative"
        aria-hidden="true"
        className={`${isStarred ? "fill-warning text-warning" : undefined}`}
      />
      <span className="flex items-baseline gap-2">
        {isStarred ? "Starred" : "Star"}
        <span className="text-primary-foreground/60 text-xs">{count}</span>
      </span>
    </Button>
  );
}

export { Particle as PButton26 };
