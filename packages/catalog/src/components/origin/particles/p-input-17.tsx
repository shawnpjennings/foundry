// Origin UI (coss ui) particle p-input-17 — @coss/p-input-17 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput17`: the proof page imports it by name)
// only.
import { useId } from "react";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  const id = useId();
  return (
    <Input
      className="read-only:bg-muted"
      defaultValue="This is a read-only input"
      id={id}
      readOnly
      type="text"
    />
  );
}

export { Particle as PInput17 };
