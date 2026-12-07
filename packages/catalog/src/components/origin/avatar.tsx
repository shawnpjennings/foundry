"use client";

// Origin UI (coss ui) Avatar — installed with shadcn@4.21.0 from @coss/avatar (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-avatar` (shadcn core has `avatar`). Foundry patch: the stock `rounded-full`
// dropped, so the avatar takes the theme's avatar corner (`--cmp-avatar-radius`, families.css's `[data-slot=avatar]`
// rule); the fallback inherits it.
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Avatar({
  className,
  ...props
}: AvatarPrimitive.Root.Props): React.ReactElement {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative isolate inline-flex size-8 shrink-0 select-none items-center justify-center overflow-hidden bg-background align-middle font-medium text-xs",
        className,
      )}
      data-slot="avatar"
      {...props}
    />
  );
}

export function AvatarImage({
  className,
  ...props
}: AvatarPrimitive.Image.Props): React.ReactElement {
  return (
    <AvatarPrimitive.Image
      className={cn(
        "absolute inset-0 z-10 size-full object-cover data-[error]:invisible data-[loading]:invisible",
        className,
      )}
      data-slot="avatar-image"
      {...props}
    />
  );
}

export function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props): React.ReactElement {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "absolute inset-0 flex size-full items-center justify-center rounded-[inherit] bg-muted",
        className,
      )}
      data-slot="avatar-fallback"
      {...props}
    />
  );
}

export { AvatarPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Avatar as OriginAvatar,
  AvatarImage as OriginAvatarImage,
  AvatarFallback as OriginAvatarFallback,
};
