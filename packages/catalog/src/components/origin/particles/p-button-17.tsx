// Origin UI (coss ui) particle p-button-17 — @coss/p-button-17 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton17`: the proof page imports it by
// name); next/link's Link → a plain `<a>` (no Next.js in the catalog).
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return <Button render={<a href="/" />}>Link</Button>;
}

export { Particle as PButton17 };
