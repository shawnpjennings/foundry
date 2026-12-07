// Origin UI (coss ui) particle p-meter-2 — @coss/p-meter-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PMeter2`: the proof page imports it by name)
// only.
import { Meter } from "@foundry/catalog/components/origin/meter";

export default function Particle() {
  return <Meter value={50} />;
}

export { Particle as PMeter2 };
