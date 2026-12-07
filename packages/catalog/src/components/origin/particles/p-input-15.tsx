// Origin UI (coss ui) particle p-input-15 — @coss/p-input-15 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput15`: the proof page imports it by name)
// only.
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Input
      aria-label="Email"
      className="border-transparent bg-muted shadow-none before:hidden"
      placeholder="Email"
      type="email"
    />
  );
}

export { Particle as PInput15 };
