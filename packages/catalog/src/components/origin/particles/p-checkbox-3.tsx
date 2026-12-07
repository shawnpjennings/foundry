// Origin UI (coss ui) particle p-checkbox-3 — @coss/p-checkbox-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCheckbox3`: the proof page imports it by
// name) only.
import { useId } from "react";
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  const id = useId();

  return (
    <div className="flex items-start gap-2">
      <Checkbox defaultChecked id={id} />
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>Accept terms and conditions</Label>
        <p className="text-muted-foreground text-xs">
          By clicking this checkbox, you agree to the terms and conditions.
        </p>
      </div>
    </div>
  );
}

export { Particle as PCheckbox3 };
