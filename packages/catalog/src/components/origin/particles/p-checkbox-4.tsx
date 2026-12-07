// Origin UI (coss ui) particle p-checkbox-4 — @coss/p-checkbox-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCheckbox4`: the proof page imports it by
// name) only.
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  return (
    <Label className="flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-[checked]:border-primary/48 has-data-[checked]:bg-accent/50">
      <Checkbox defaultChecked />
      <div className="flex flex-col gap-1">
        <p>Enable notifications</p>
        <p className="text-muted-foreground text-xs">
          You can enable or disable notifications at any time.
        </p>
      </div>
    </Label>
  );
}

export { Particle as PCheckbox4 };
