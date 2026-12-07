// Origin UI (coss ui) particle p-avatar-11 — @coss/p-avatar-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAvatar11`: the proof page imports it by
// name); `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@foundry/catalog/components/origin/avatar";
import { Badge } from "@foundry/catalog/components/origin/badge";

export default function Particle() {
  return (
    <div className="relative">
      <Avatar className="rounded-lg">
        <AvatarImage
          alt="User"
          src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
        />
        <AvatarFallback className="rounded-lg">LT</AvatarFallback>
      </Avatar>
      <Badge
        className="absolute -end-1.5 -top-1.5 rounded-4xl outline-2 outline-background outline-solid"
        size="sm"
      >
        6
      </Badge>
    </div>
  );
}

export { Particle as PAvatar11 };
