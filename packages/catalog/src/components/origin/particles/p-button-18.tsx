// Origin UI (coss ui) particle p-button-18 — @coss/p-button-18 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton18`: the proof page imports it by
// name) only.
import { Button } from "@foundry/catalog/components/origin/button";
import { Spinner } from "@foundry/catalog/components/origin/spinner";

export default function Particle() {
  return (
    <Button disabled>
      <Spinner />
      Loading...
    </Button>
  );
}

export { Particle as PButton18 };
