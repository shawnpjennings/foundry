// Origin UI (coss ui) particle p-avatar-2 — @coss/p-avatar-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAvatar2`: the proof page imports it by name)
// only.
import { Avatar, AvatarFallback } from "@foundry/catalog/components/origin/avatar";

export default function Particle() {
  return (
    <Avatar>
      <AvatarFallback>LT</AvatarFallback>
    </Avatar>
  );
}

export { Particle as PAvatar2 };
