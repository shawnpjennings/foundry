// Origin UI (coss ui) particle p-input-13 — @coss/p-input-13 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput13`: the proof page imports it by name)
// only.
import { useId } from "react";
import { Input } from "@foundry/catalog/components/origin/input";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        Email <span className="text-destructive">*</span>
      </Label>
      <Input id={id} placeholder="Email" required type="email" />
    </div>
  );
}

export { Particle as PInput13 };
