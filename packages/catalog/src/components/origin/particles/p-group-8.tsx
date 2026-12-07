// Origin UI (coss ui) particle p-group-8 — @coss/p-group-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup8`: the proof page imports it by name)
// only.
import { Group, GroupSeparator, GroupText } from "@foundry/catalog/components/origin/group";
import { Input } from "@foundry/catalog/components/origin/input";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  return (
    <Group aria-label="Domain input">
      <Input
        aria-label="Domain"
        defaultValue="coss"
        id="domain-suffix"
        type="text"
      />
      <GroupSeparator />
      <GroupText
        render={<Label aria-label="Domain suffix" htmlFor="domain-suffix" />}
      >
        .com
      </GroupText>
    </Group>
  );
}

export { Particle as PGroup8 };
