// Origin UI (coss ui) particle p-toggle-1 — @coss/p-toggle-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToggle1`: the proof page imports it by name)
// only.
import { Toggle } from "@foundry/catalog/components/origin/toggle";

export default function Particle() {
  return <Toggle>Toggle</Toggle>;
}

export { Particle as PToggle1 };
