// Origin UI (coss ui) particle p-checkbox-2 — @coss/p-checkbox-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCheckbox2`: the proof page imports it by
// name) only.
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  return (
    <Label>
      <Checkbox defaultChecked disabled />
      Accept terms and conditions
    </Label>
  );
}

export { Particle as PCheckbox2 };
