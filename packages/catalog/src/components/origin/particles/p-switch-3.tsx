// Origin UI (coss ui) particle p-switch-3 — @coss/p-switch-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSwitch3`: the proof page imports it by name)
// only.
import { useId } from "react";
import { Label } from "@foundry/catalog/components/origin/label";
import { Switch } from "@foundry/catalog/components/origin/switch";

export default function Particle() {
  const id = useId();

  return (
    <div className="flex items-start gap-2">
      <Switch defaultChecked id={id} />
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>Marketing emails</Label>
        <p className="text-muted-foreground text-xs">
          By enabling marketing emails, you agree to receive emails.
        </p>
      </div>
    </div>
  );
}

export { Particle as PSwitch3 };
