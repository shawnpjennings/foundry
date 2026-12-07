// Origin UI (coss ui) particle p-button-5 — @coss/p-button-5 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton5`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return <Button variant="destructive-outline">Delete</Button>;
}

export { Particle as PButton5 };
