// Origin UI (coss ui) particle p-group-17 — @coss/p-group-17 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup17`: the proof page imports it by name)
// only.
import { Group, GroupSeparator, GroupText } from "@foundry/catalog/components/origin/group";
import { Input } from "@foundry/catalog/components/origin/input";
import { Label } from "@foundry/catalog/components/origin/label";

export default function Particle() {
  return (
    <Group aria-label="Price input">
      <Input
        aria-label="Enter the amount"
        className="text-right"
        defaultValue="100"
        id="amount"
        type="text"
      />
      <GroupSeparator />
      <GroupText render={<Label aria-label="Currency" htmlFor="amount" />}>
        USD
      </GroupText>
    </Group>
  );
}

export { Particle as PGroup17 };
