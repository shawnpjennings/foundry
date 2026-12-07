// Origin UI (coss ui) particle p-button-28 — @coss/p-button-28 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton28`: the proof page imports it by
// name); `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@foundry/catalog/components/origin/avatar";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  return (
    <Button className="rounded-4xl ps-1">
      <Avatar className="size-6">
        <AvatarImage
          alt="Luke Tracy"
          src="https://images.unsplash.com/photo-1628157588553-5eeea00af15c?w=128&h=128&dpr=2&q=80"
        />
        <AvatarFallback>LT</AvatarFallback>
      </Avatar>
      @georgelucas
    </Button>
  );
}

export { Particle as PButton28 };
