// Origin UI (coss ui) particle p-badge-15 — @coss/p-badge-15 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge15`: the proof page imports it by name)
// only.
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return (
    <Badge variant="outline">
      Notifications
      <span className="ms-1 font-semibold text-primary">5</span>
    </Badge>
  );
}

export { Particle as PBadge15 };
