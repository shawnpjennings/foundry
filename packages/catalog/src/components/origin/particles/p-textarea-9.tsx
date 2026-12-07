// Origin UI (coss ui) particle p-textarea-9 — @coss/p-textarea-9 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea9`: the proof page imports it by
// name) only.
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return (
    <Textarea
      aria-label="Message"
      className="border-transparent bg-muted shadow-none before:hidden"
      placeholder="Type your message here"
    />
  );
}

export { Particle as PTextarea9 };
