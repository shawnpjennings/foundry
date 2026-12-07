// Origin UI (coss ui) particle p-spinner-1 — @coss/p-spinner-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSpinner1`: the proof page imports it by
// name) only.
import { Spinner } from "@foundry/catalog/components/origin/spinner";

export default function Particle() {
  return <Spinner />;
}

export { Particle as PSpinner1 };
