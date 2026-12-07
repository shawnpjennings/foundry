// Origin UI (coss ui) particle p-group-22 — @coss/p-group-22 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup22`: the proof page imports it by name)
// only.
import { Group, GroupSeparator } from "@foundry/catalog/components/origin/group";
import { Label } from "@foundry/catalog/components/origin/label";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from "@foundry/catalog/components/origin/number-field";

export default function Particle() {
  return (
    <div className="flex flex-col gap-2">
      <Label>Range</Label>
      <Group aria-label="Range input">
        <NumberField aria-label="Min value" render={<NumberFieldGroup />}>
          <NumberFieldInput className="text-left" placeholder="From" />
        </NumberField>
        <GroupSeparator />
        <NumberField aria-label="Max value" render={<NumberFieldGroup />}>
          <NumberFieldInput className="text-left" placeholder="To" />
        </NumberField>
      </Group>
    </div>
  );
}

export { Particle as PGroup22 };
