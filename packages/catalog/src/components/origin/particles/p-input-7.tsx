// Origin UI (coss ui) particle p-input-7 — @coss/p-input-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput7`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";
import { Group } from "@foundry/catalog/components/origin/group";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Group aria-label="Email subscription" className="gap-2">
      <Input
        aria-label="Email"
        className="flex-1"
        placeholder="you@example.com"
        type="email"
      />
      <div>
        <Button variant="outline">Send</Button>
      </div>
    </Group>
  );
}

export { Particle as PInput7 };
