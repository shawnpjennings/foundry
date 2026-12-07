// Origin UI (coss ui) particle p-badge-14 — @coss/p-badge-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge14`: the proof page imports it by
// name); `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return <Badge className="rounded-4xl">Badge</Badge>;
}

export { Particle as PBadge14 };
