// Origin UI (coss ui) particle p-textarea-7 — @coss/p-textarea-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea7`: the proof page imports it by
// name) only.
import { useId } from "react";
import { Label } from "@foundry/catalog/components/origin/label";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        Message <span className="text-destructive">*</span>
      </Label>
      <Textarea id={id} placeholder="Type your message here" required />
    </div>
  );
}

export { Particle as PTextarea7 };
