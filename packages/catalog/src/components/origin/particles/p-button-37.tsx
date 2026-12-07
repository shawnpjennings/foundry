"use client";

// Origin UI (coss ui) particle p-button-37 — @coss/p-button-37 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton37`: the proof page imports it by
// name); lucide icons → the catalog's Icon; `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top
// step: square in a square theme).
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  const [open, setOpen] = useState(false);

  return (
    <Button
      aria-expanded={open}
      aria-label={open ? "Close menu" : "Open menu"}
      className="rounded-4xl before:rounded-4xl"
      onClick={() => setOpen((prevState) => !prevState)}
      size="icon"
      variant="outline"
    >
      <Icon name="plus" data-foundry-icon="functional"
        aria-hidden="true"
        className="in-[[aria-expanded=true]]:rotate-[135deg] transition-transform duration-500 ease-[cubic-bezier(0.68,-0.6,0.32,1.6)]"
      />
    </Button>
  );
}

export { Particle as PButton37 };
