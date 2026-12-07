// Origin UI (coss ui) particle p-group-20 — @coss/p-group-20 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup20`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";
import { Group, GroupSeparator } from "@foundry/catalog/components/origin/group";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Group aria-label="Email subscription">
      <Input aria-label="Email" placeholder="Email" type="email" />
      <GroupSeparator />
      <Button variant="outline">Subscribe</Button>
    </Group>
  );
}

export { Particle as PGroup20 };
