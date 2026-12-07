// Origin UI (coss ui) particle p-button-16 — @coss/p-button-16 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton16`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button>
      <Icon name="download" data-foundry-icon="decorative" aria-hidden="true" />
      Download
    </Button>
  );
}

export { Particle as PButton16 };
