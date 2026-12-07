// Origin UI (coss ui) particle p-checkbox-1 — @coss/p-checkbox-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCheckbox1`: the proof page imports it by
// name) only.
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  return (
    <Label>
      <Checkbox />
      Accept terms and conditions
    </Label>
  );
}

export { Particle as PCheckbox1 };
