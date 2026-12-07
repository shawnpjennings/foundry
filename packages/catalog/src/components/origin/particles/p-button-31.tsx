// Origin UI (coss ui) particle p-button-31 — @coss/p-button-31 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton31`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import { Kbd, KbdGroup } from "@foundry/catalog/components/origin/kbd";

export default function Particle() {
  return (
    <Button variant="outline">
      <Icon name="printer" data-foundry-icon="decorative" aria-hidden="true" />
      Print
      <KbdGroup className="-me-1">
        <Kbd>&#8984;</Kbd>
        <Kbd>P</Kbd>
      </KbdGroup>
    </Button>
  );
}

export { Particle as PButton31 };
