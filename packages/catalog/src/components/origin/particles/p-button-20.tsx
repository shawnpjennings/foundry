// Origin UI (coss ui) particle p-button-20 — @coss/p-button-20 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton20`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button variant="link">
      <Icon name="chevron-left" data-foundry-icon="functional" aria-hidden="true" />
      Go back
    </Button>
  );
}

export { Particle as PButton20 };
