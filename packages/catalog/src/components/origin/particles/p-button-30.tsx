// Origin UI (coss ui) particle p-button-30 — @coss/p-button-30 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton30`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button>
      Get Started
      <Icon name="arrow-right" data-foundry-icon="decorative"
        aria-hidden="true"
        className="in-[[data-slot=button]:hover]:translate-x-0.5 transition-transform"
      />
    </Button>
  );
}

export { Particle as PButton30 };
