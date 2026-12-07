// Origin UI (coss ui) particle p-switch-1 — @coss/p-switch-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSwitch1`: the proof page imports it by name)
// only.
import { Label } from "@foundry/catalog/components/origin/label";
import { Switch } from "@foundry/catalog/components/origin/switch";

export default function Particle() {
  return (
    <Label>
      <Switch />
      Marketing emails
    </Label>
  );
}

export { Particle as PSwitch1 };
