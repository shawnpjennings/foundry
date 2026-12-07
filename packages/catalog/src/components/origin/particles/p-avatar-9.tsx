// Origin UI (coss ui) particle p-avatar-9 — @coss/p-avatar-9 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PAvatar9`: the proof page imports it by
// name); Tailwind palette status hues → the status roles (success, warning, destructive, info); `rounded-full` pills
// and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@foundry/catalog/components/origin/avatar";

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
      <span
        aria-hidden="true"
        className="absolute -end-0.5 -top-0.5 size-2 rounded-4xl bg-success outline-2 outline-background"
      />
    </div>
  );
}

export { Particle as PAvatar9 };
