// Origin UI (coss ui) Skeleton — installed with shadcn@4.21.0 from @coss/skeleton (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-skeleton` (shadcn core has `skeleton`). Foundry patch: the shimmer (a
// gradient over Tailwind palette white, and the item's own `skeleton` keyframes) → the theme's `muted` fill with
// Tailwind's `animate-pulse`, so the item needs no CSS of its own.
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "animate-pulse rounded-sm bg-muted",
        className,
      )}
      data-slot="skeleton"
      {...props}
    />
  );
}

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Skeleton as OriginSkeleton,
};
