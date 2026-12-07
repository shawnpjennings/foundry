// Origin UI (coss ui) particle p-avatar-14 — @coss/p-avatar-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAvatar14`: the proof page imports it by
// name) only.
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@foundry/catalog/components/origin/avatar";

export default function Particle() {
  return (
    <div className="flex -space-x-3">
      <Avatar className="size-12 ring-2 ring-background">
        <AvatarImage
          alt="U1"
          src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=144&h=144&dpr=2&q=80"
        />
        <AvatarFallback>U1</AvatarFallback>
      </Avatar>
      <Avatar className="size-12 ring-2 ring-background">
        <AvatarImage
          alt="U2"
          src="https://images.unsplash.com/photo-1628157588553-5eeea00af15c?w=144&h=144&dpr=2&q=80"
        />
        <AvatarFallback>U2</AvatarFallback>
      </Avatar>
      <Avatar className="size-12 ring-2 ring-background">
        <AvatarImage
          alt="U3"
          src="https://images.unsplash.com/photo-1655874819398-c6dfbec68ac7?w=144&h=144&dpr=2&q=80"
        />
        <AvatarFallback>U3</AvatarFallback>
      </Avatar>
    </div>
  );
}

export { Particle as PAvatar14 };
