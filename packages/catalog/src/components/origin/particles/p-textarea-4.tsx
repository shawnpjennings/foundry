// Origin UI (coss ui) particle p-textarea-4 — @coss/p-textarea-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea4`: the proof page imports it by
// name) only.
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return <Textarea disabled placeholder="Can't type here" />;
}

export { Particle as PTextarea4 };
