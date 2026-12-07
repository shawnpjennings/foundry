// Origin UI (coss ui) particle p-input-12 — @coss/p-input-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput12`: the proof page imports it by name)
// only.
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@foundry/catalog/components/origin/input-group";
import { Spinner } from "@foundry/catalog/components/origin/spinner";

export default function Particle() {
  return (
    <InputGroup>
      <InputGroupInput disabled placeholder="Processing…" type="search" />
      <InputGroupAddon>
        <Spinner />
      </InputGroupAddon>
    </InputGroup>
  );
}

export { Particle as PInput12 };
