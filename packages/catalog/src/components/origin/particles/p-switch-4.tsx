// Origin UI (coss ui) particle p-switch-4 — @coss/p-switch-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSwitch4`: the proof page imports it by name)
// only.
import { useId } from "react";
import { Label } from "@foundry/catalog/components/origin/label";
import { Switch } from "@foundry/catalog/components/origin/switch";

export default function Particle() {
  const id = useId();

  return (
    <Label
      className="flex items-center gap-6 rounded-lg border p-3 hover:bg-accent/50 has-data-[checked]:border-primary/48 has-data-[checked]:bg-accent/50"
      htmlFor={id}
    >
      <div className="flex flex-col gap-1">
        <p>Enable notifications</p>
        <p className="text-muted-foreground text-xs">
          You can enable or disable notifications at any time.
        </p>
      </div>
      <Switch
        className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
        defaultChecked
        id={id}
      />
    </Label>
  );
}

export { Particle as PSwitch4 };
