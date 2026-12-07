// Origin UI (coss ui) particle p-toggle-group-7 — @coss/p-toggle-group-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToggleGroup7`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@foundry/catalog/components/origin/toggle-group";

export default function ParticleItem() {
  return (
    <ToggleGroup defaultValue={["bold"]}>
      <ToggleGroupItem aria-label="Toggle bold" value="bold">
        <Icon name="bold" data-foundry-icon="functional" />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Toggle italic" disabled value="italic">
        <Icon name="italic" data-foundry-icon="functional" />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Toggle underline" value="underline">
        <Icon name="underline" data-foundry-icon="functional" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export { ParticleItem as PToggleGroup7 };
