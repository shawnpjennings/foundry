// Origin UI (coss ui) particle p-textarea-10 — @coss/p-textarea-10 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea10`: the proof page imports it by
// name) only.
import { useId } from "react";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  const id = useId();
  return (
    <Textarea
      className="read-only:bg-muted"
      defaultValue="This is a read-only textarea"
      id={id}
      readOnly
    />
  );
}

export { Particle as PTextarea10 };
