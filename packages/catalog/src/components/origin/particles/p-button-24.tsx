// Origin UI (coss ui) particle p-button-24 — @coss/p-button-24 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton24`: the proof page imports it by
// name); Remix brand logos → Simple Icons' (react-icons/si, the catalog's).
import { SiFacebook, SiGithub, SiGoogle, SiX } from "react-icons/si";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <div className="inline-flex flex-wrap gap-2">
      <Button aria-label="Login with Google" size="icon" variant="outline">
        <SiGoogle aria-hidden="true" />
      </Button>
      <Button aria-label="Login with Facebook" size="icon" variant="outline">
        <SiFacebook aria-hidden="true" />
      </Button>
      <Button aria-label="Login with X" size="icon" variant="outline">
        <SiX aria-hidden="true" />
      </Button>
      <Button aria-label="Login with GitHub" size="icon" variant="outline">
        <SiGithub aria-hidden="true" />
      </Button>
    </div>
  );
}

export { Particle as PButton24 };
