// Origin UI (coss ui) particle p-button-11 — @coss/p-button-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton11`: the proof page imports it by
// name) only.
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return <Button size="xl">Button</Button>;
}

export { Particle as PButton11 };
