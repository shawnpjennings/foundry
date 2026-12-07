// Origin UI (coss ui) particle p-badge-5 — @coss/p-badge-5 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge5`: the proof page imports it by name)
// only.
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return <Badge variant="info">Badge</Badge>;
}

export { Particle as PBadge5 };
