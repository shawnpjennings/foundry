// Origin UI (coss ui) particle p-textarea-15 — @coss/p-textarea-15 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea15`: the proof page imports it by
// name) only.
import { Button } from "@foundry/catalog/components/origin/button";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return (
    <div className="flex flex-col gap-2">
      <Textarea placeholder="Type your message here" />
      <Button className="self-start">Send</Button>
    </div>
  );
}

export { Particle as PTextarea15 };
