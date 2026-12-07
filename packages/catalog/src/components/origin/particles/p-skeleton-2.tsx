// Origin UI (coss ui) particle p-skeleton-2 — @coss/p-skeleton-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSkeleton2`: the proof page imports it by
// name); the avatar placeholder's `rounded-full` → the theme's avatar corner (`--cmp-avatar-radius`).
import { Skeleton } from "@foundry/catalog/components/origin/skeleton";

export default function Particle() {
  return (
    <div className="flex w-full max-w-92 items-center gap-4">
      <Skeleton className="size-10 rounded-(--cmp-avatar-radius,9999px)" />
      <div className="flex flex-1 flex-col">
        <Skeleton className="my-0.5 h-4 max-w-54" />
        <div className="flex max-w-54 items-center gap-1">
          <Skeleton className="my-0.5 h-4 w-1/2" />
          <Skeleton className="my-0.5 h-4 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-6 w-17" />
    </div>
  );
}

export { Particle as PSkeleton2 };
