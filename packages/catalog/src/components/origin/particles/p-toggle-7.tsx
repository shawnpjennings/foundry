// Origin UI (coss ui) particle p-toggle-7 — @coss/p-toggle-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToggle7`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Toggle } from "@foundry/catalog/components/origin/toggle";

export default function Particle() {
  return (
    <div className="flex items-center gap-1">
      <Toggle aria-label="Toggle bold" variant="outline">
        <Icon name="bold" data-foundry-icon="functional" />
      </Toggle>
      <Toggle aria-label="Toggle italic" variant="outline">
        <Icon name="italic" data-foundry-icon="functional" />
      </Toggle>
      <Toggle aria-label="Toggle underline" variant="outline">
        <Icon name="underline" data-foundry-icon="functional" />
      </Toggle>
    </div>
  );
}

export { Particle as PToggle7 };
