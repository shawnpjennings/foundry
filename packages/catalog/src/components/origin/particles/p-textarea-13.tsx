// Origin UI (coss ui) particle p-textarea-13 — @coss/p-textarea-13 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea13`: the proof page imports it by
// name) only.
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return (
    <Textarea
      className="*:field-sizing-fixed *:min-h-0"
      placeholder="Type your message here"
      rows={2}
    />
  );
}

export { Particle as PTextarea13 };
