// Origin UI (coss ui) particle p-button-23 — @coss/p-button-23 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton23`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button className="pe-0" variant="outline">
      <Icon name="thumbs-up" data-foundry-icon="decorative" aria-hidden="true" />
      Like
      <span className="relative ms-1 px-3 font-medium text-muted-foreground text-xs before:absolute before:inset-0 before:left-0 before:w-px before:bg-input">
        86
      </span>
    </Button>
  );
}

export { Particle as PButton23 };
