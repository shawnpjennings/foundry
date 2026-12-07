// Origin UI (coss ui) particle p-textarea-3 — @coss/p-textarea-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea3`: the proof page imports it by
// name) only.
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return <Textarea placeholder="Type your message here" size="lg" />;
}

export { Particle as PTextarea3 };
