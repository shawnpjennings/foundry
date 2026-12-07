// Origin UI (coss ui) particle p-radio-group-4 — @coss/p-radio-group-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PRadioGroup4`: the proof page imports it by
// name) only.
import { Label } from "@foundry/catalog/components/origin/label";
import { Radio, RadioGroup } from "@foundry/catalog/components/origin/radio-group";

export default function Particle() {
  return (
    <RadioGroup defaultValue="r-1">
      <Label className="flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-[checked]:border-primary/48 has-data-[checked]:bg-accent/50">
        <Radio value="r-1" />
        <div className="flex flex-col gap-1">
          <p>Email</p>
          <p className="text-muted-foreground text-xs">
            Receive notifications via email.
          </p>
        </div>
      </Label>
      <Label className="flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-[checked]:border-primary/48 has-data-[checked]:bg-accent/50">
        <Radio value="r-2" />
        <div className="flex flex-col gap-1">
          <p>SMS</p>
          <p className="text-muted-foreground text-xs">
            Receive notifications via text message.
          </p>
        </div>
      </Label>
    </RadioGroup>
  );
}

export { Particle as PRadioGroup4 };
