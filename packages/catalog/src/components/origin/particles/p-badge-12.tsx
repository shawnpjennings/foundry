// Origin UI (coss ui) particle p-badge-12 — @coss/p-badge-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBadge12`: the proof page imports it by
// name); next/link's Link → a plain `<a>` (no Next.js in the catalog).
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return <Badge render={<a href="/" />}>Badge</Badge>;
}

export { Particle as PBadge12 };
