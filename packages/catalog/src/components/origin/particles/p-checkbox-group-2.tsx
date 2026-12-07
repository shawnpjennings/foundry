// Origin UI (coss ui) particle p-checkbox-group-2 — @coss/p-checkbox-group-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCheckboxGroup2`: the proof page imports it
// by name) only.
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { CheckboxGroup } from "@foundry/catalog/components/origin/checkbox-group";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  return (
    <CheckboxGroup aria-label="Select frameworks" defaultValue={["next"]}>
      <Label>
        <Checkbox value="next" />
        Next.js
      </Label>
      <Label>
        <Checkbox disabled value="vite" />
        Vite
      </Label>
      <Label>
        <Checkbox value="astro" />
        Astro
      </Label>
    </CheckboxGroup>
  );
}

export { Particle as PCheckboxGroup2 };
