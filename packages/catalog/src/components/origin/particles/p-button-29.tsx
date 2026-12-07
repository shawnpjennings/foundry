// Origin UI (coss ui) particle p-button-29 — @coss/p-button-29 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton29`: the proof page imports it by
// name); `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return <Button className="rounded-4xl">Pill Button</Button>;
}

export { Particle as PButton29 };
