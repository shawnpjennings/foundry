// Origin UI (coss ui) particle p-toggle-3 — @coss/p-toggle-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToggle3`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Toggle } from "@foundry/catalog/components/origin/toggle";

export default function Particle() {
  return (
    <Toggle aria-label="Toggle bold" variant="outline">
      <Icon name="bold" data-foundry-icon="functional" />
    </Toggle>
  );
}

export { Particle as PToggle3 };
