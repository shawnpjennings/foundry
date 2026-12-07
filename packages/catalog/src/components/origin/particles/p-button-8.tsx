// Origin UI (coss ui) particle p-button-8 — @coss/p-button-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton8`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return <Button size="xs">Button</Button>;
}

export { Particle as PButton8 };
