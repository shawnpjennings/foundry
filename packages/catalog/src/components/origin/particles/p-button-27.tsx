// Origin UI (coss ui) particle p-button-27 — @coss/p-button-27 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton27`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import { Group, GroupSeparator } from "@foundry/catalog/components/origin/group";

export default function Particle() {
  return (
    <Group>
      <Button aria-label="QR code" size="icon">
        <Icon name="qr-code" data-foundry-icon="functional" aria-hidden="true" />
      </Button>
      <GroupSeparator className="bg-primary/72" />
      <Button>Sign in</Button>
    </Group>
  );
}

export { Particle as PButton27 };
