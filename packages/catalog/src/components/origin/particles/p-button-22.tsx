// Origin UI (coss ui) particle p-button-22 — @coss/p-button-22 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton22`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <div className="inline-grid w-fit grid-cols-3 gap-1">
      <Button
        aria-label="Pan camera up"
        className="col-start-2"
        size="icon"
        variant="outline"
      >
        <Icon name="chevron-up" data-foundry-icon="functional" aria-hidden="true" />
      </Button>
      <Button
        aria-label="Pan camera left"
        className="col-start-1"
        size="icon"
        variant="outline"
      >
        <Icon name="chevron-left" data-foundry-icon="functional" aria-hidden="true" />
      </Button>
      <div aria-hidden="true" className="flex items-center justify-center">
        <Icon name="circle" data-foundry-icon="functional" className="size-4 opacity-80" />
      </div>
      <Button aria-label="Pan camera right" size="icon" variant="outline">
        <Icon name="chevron-right" data-foundry-icon="functional" aria-hidden="true" />
      </Button>
      <Button
        aria-label="Pan camera down"
        className="col-start-2"
        size="icon"
        variant="outline"
      >
        <Icon name="chevron-down" data-foundry-icon="functional" aria-hidden="true" />
      </Button>
    </div>
  );
}

export { Particle as PButton22 };
