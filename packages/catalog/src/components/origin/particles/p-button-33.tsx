// Origin UI (coss ui) particle p-button-33 — @coss/p-button-33 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton33`: the proof page imports it by
// name) only.
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <div className="inline-flex items-center gap-2">
      <Button variant="ghost">Cancel</Button>
      <Button>Save</Button>
    </div>
  );
}

export { Particle as PButton33 };
