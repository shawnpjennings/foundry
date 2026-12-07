// Origin UI (coss ui) Kbd — installed with shadcn@4.21.0 from @coss/kbd (MIT, Base UI flavor) into
// components/origin (its own folder, J12). Foundry patch (K4, foundry-mwz): the fixed 0.25rem corner
// reads the bundle radius ladder (rounded-xs = radius × 0.4), so square presets stay square.
import type * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Kbd({
  className,
  ...props
}: React.ComponentProps<"kbd">): React.ReactElement {
  return (
    <kbd
      className={cn(
        "pointer-events-none inline-flex h-5 min-w-5 select-none items-center justify-center gap-1 rounded-xs bg-muted px-1 font-medium font-sans text-muted-foreground text-xs [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      data-slot="kbd"
      {...props}
    />
  );
}

export function KbdGroup({
  className,
  ...props
}: React.ComponentProps<"kbd">): React.ReactElement {
  return (
    <kbd
      className={cn("inline-flex items-center gap-1", className)}
      data-slot="kbd-group"
      {...props}
    />
  );
}

// Prefixed names too (foundry-77j): shadcn core has its own Kbd, so a page can hold both (the export's proof page does).
export { Kbd as OriginKbd, KbdGroup as OriginKbdGroup };
