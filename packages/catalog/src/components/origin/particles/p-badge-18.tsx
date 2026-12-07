// Origin UI (coss ui) particle p-badge-18 — @coss/p-badge-18 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge18`: the proof page imports it by
// name); Tailwind palette status hues → the status roles (success, warning, destructive, info); `rounded-full` pills
// and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return (
    <Badge variant="outline">
      <span aria-hidden="true" className="size-1.5 rounded-4xl bg-destructive" />
      Failed
    </Badge>
  );
}

export { Particle as PBadge18 };
