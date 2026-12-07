// Origin UI (coss ui) particle p-button-34 — @coss/p-button-34 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton34`: the proof page imports it by
// name); Tailwind palette status hues → the status roles (success, warning, destructive, info); `rounded-full` pills
// and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button variant="outline">
      <span
        aria-hidden="true"
        className="relative size-2 rounded-4xl bg-success before:absolute before:inset-0 before:animate-ping before:rounded-4xl before:bg-success before:opacity-75"
      />
      Online
    </Button>
  );
}

export { Particle as PButton34 };
