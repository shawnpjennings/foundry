// Origin UI (coss ui) particle p-button-32 — @coss/p-button-32 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton32`: the proof page imports it by
// name) only.
import { Badge } from "@foundry/catalog/components/origin/badge";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button variant="outline">
      Messages
      <Badge className="-me-1" variant="outline">
        18
      </Badge>
    </Button>
  );
}

export { Particle as PButton32 };
