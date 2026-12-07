// Origin UI (coss ui) particle p-avatar-6 — @coss/p-avatar-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAvatar6`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Avatar, AvatarFallback } from "@foundry/catalog/components/origin/avatar";

export default function Particle() {
  return (
    <Avatar>
      <AvatarFallback>
        <Icon name="user" data-foundry-icon="functional" className="size-4" />
      </AvatarFallback>
    </Avatar>
  );
}

export { Particle as PAvatar6 };
