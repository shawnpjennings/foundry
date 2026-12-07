// Origin UI (coss ui) particle p-radio-group-2 — @coss/p-radio-group-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PRadioGroup2`: the proof page imports it by
// name) only.
import { Label } from "@foundry/catalog/components/origin/label";
import { Radio, RadioGroup } from "@foundry/catalog/components/origin/radio-group";

export default function Particle() {
  return (
    <RadioGroup defaultValue="next">
      <Label>
        <Radio value="next" /> Next.js
      </Label>
      <Label>
        <Radio disabled value="vite" /> Vite (disabled)
      </Label>
      <Label>
        <Radio value="astro" /> Astro
      </Label>
    </RadioGroup>
  );
}

export { Particle as PRadioGroup2 };
