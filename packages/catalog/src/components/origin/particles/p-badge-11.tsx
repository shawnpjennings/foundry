// Origin UI (coss ui) particle p-badge-11 — @coss/p-badge-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge11`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return (
    <Badge variant="outline">
      <Icon name="check" data-foundry-icon="functional" aria-hidden="true" />
      Verified
    </Badge>
  );
}

export { Particle as PBadge11 };
