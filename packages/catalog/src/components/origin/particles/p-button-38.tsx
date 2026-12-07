// Origin UI (coss ui) particle p-button-38 — @coss/p-button-38 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton38`: the proof page imports it by
// name); Remix brand logos → Simple Icons' (react-icons/si, the catalog's).
import { SiGithub, SiGoogle, SiX } from "react-icons/si";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline">
        <SiGoogle aria-hidden="true" />
        <span className="flex-1">Login with Google</span>
      </Button>
      <Button variant="outline">
        <SiX aria-hidden="true" />
        <span className="flex-1">Login with X</span>
      </Button>
      <Button variant="outline">
        <SiGithub aria-hidden="true" />
        <span className="flex-1">Login with GitHub</span>
      </Button>
    </div>
  );
}

export { Particle as PButton38 };
