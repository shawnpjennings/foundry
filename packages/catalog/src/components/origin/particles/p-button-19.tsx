"use client";

// Origin UI (coss ui) particle p-button-19 — @coss/p-button-19 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton19`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const toggleExpand = () => {
    setIsExpanded((prevState) => !prevState);
  };

  return (
    <Button
      aria-controls="expandable-content"
      aria-expanded={isExpanded}
      className="gap-1"
      onClick={toggleExpand}
      variant="ghost" // Use this ID on the element that this button controls
    >
      {isExpanded ? "Show less" : "Show more"}
      {isExpanded ? (
        <Icon name="chevron-up" data-foundry-icon="functional" aria-hidden="true" className="-me-1" />
      ) : (
        <Icon name="chevron-down" data-foundry-icon="functional" aria-hidden="true" className="-me-1" />
      )}
    </Button>
  );
}

export { Particle as PButton19 };
