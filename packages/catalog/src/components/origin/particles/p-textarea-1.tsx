// Origin UI (coss ui) particle p-textarea-1 — @coss/p-textarea-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea1`: the proof page imports it by
// name) only.
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return <Textarea placeholder="Type your message here" />;
}

export { Particle as PTextarea1 };
