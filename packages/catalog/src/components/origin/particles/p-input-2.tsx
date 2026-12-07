// Origin UI (coss ui) particle p-input-2 — @coss/p-input-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput2`: the proof page imports it by name)
// only.
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Input
      aria-label="Enter text"
      placeholder="Enter text"
      size="sm"
      type="text"
    />
  );
}

export { Particle as PInput2 };
