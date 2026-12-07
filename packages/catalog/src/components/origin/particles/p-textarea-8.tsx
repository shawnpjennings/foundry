// Origin UI (coss ui) particle p-textarea-8 — @coss/p-textarea-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea8`: the proof page imports it by
// name) only.
import { useId } from "react";
import { Label } from "@foundry/catalog/components/origin/label";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="inline-flex w-full items-center justify-between gap-2">
        <Label htmlFor={id}>Message</Label>
        <Label className="font-normal text-muted-foreground" render={<span />}>
          Optional
        </Label>
      </div>
      <Textarea id={id} placeholder="Type your message here" />
    </div>
  );
}

export { Particle as PTextarea8 };
