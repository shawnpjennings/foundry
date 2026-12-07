// Origin UI (coss ui) particle p-input-19 — @coss/p-input-19 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput19`: the proof page imports it by name)
// only.
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Input
      aria-label="Enter text"
      className="[--radius-lg:9999px] [--radius:9999px]"
      placeholder="Enter text"
      type="text"
    />
  );
}

export { Particle as PInput19 };
