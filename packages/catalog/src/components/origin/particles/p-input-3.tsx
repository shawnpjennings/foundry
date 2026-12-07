// Origin UI (coss ui) particle p-input-3 — @coss/p-input-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput3`: the proof page imports it by name)
// only.
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Input
      aria-label="Enter text"
      placeholder="Enter text"
      size="lg"
      type="text"
    />
  );
}

export { Particle as PInput3 };
