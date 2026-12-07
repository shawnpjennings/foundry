"use client";

// Origin UI (coss ui) particle p-checkbox-group-3 — @coss/p-checkbox-group-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCheckboxGroup3`: the proof page imports it
// by name) only.
import { useState } from "react";
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { CheckboxGroup } from "@foundry/catalog/components/origin/checkbox-group";
import { Label } from "@foundry/catalog/components/origin/label";

const frameworks = [
  { id: "next", name: "Next.js" },
  { id: "vite", name: "Vite" },
  { id: "astro", name: "Astro" },
];

export default function Particle() {
  const [value, setValue] = useState<string[]>([]);

  return (
    <CheckboxGroup
      allValues={frameworks.map((framework) => framework.id)}
      aria-labelledby="frameworks-caption"
      onValueChange={setValue}
      value={value}
    >
      <Label id="frameworks-caption">
        <Checkbox name="frameworks" parent />
        Frameworks
      </Label>

      {frameworks.map((framework) => (
        <Label className="ms-4" key={framework.id}>
          <Checkbox value={framework.id} />
          {framework.name}
        </Label>
      ))}
    </CheckboxGroup>
  );
}

export { Particle as PCheckboxGroup3 };
