// Origin UI (coss ui) particle p-input-14 — @coss/p-input-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput14`: the proof page imports it by name)
// only.
import { useId } from "react";
import { Input } from "@foundry/catalog/components/origin/input";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="inline-flex w-full items-center justify-between gap-2">
        <Label htmlFor={id}>Email</Label>
        <Label className="font-normal text-muted-foreground" render={<span />}>
          Optional
        </Label>
      </div>
      <Input id={id} placeholder="Email" type="email" />
    </div>
  );
}

export { Particle as PInput14 };
