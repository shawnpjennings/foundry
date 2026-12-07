"use client";

// Origin UI (coss ui) Preview card — installed with shadcn@4.21.0 from @coss/preview-card (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `preview-card`. Foundry patch: as ./popover: into the pane,
// fixed, the pane as collision boundary; stock shadow → `--shadow-lg`.
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { useCatalog } from "@foundry/catalog/components/catalog-provider";

export const PreviewCard: typeof PreviewCardPrimitive.Root =
  PreviewCardPrimitive.Root;

export function PreviewCardTrigger({
  ...props
}: PreviewCardPrimitive.Trigger.Props): React.ReactElement {
  return (
    <PreviewCardPrimitive.Trigger data-slot="preview-card-trigger" {...props} />
  );
}

export function PreviewCardPopup({
  className,
  children,
  align = "center",
  sideOffset = 4,
  anchor,
  portalProps,
  ...props
}: PreviewCardPrimitive.Popup.Props & {
  align?: PreviewCardPrimitive.Positioner.Props["align"];
  sideOffset?: PreviewCardPrimitive.Positioner.Props["sideOffset"];
  anchor?: PreviewCardPrimitive.Positioner.Props["anchor"];
  portalProps?: PreviewCardPrimitive.Portal.Props;
}): React.ReactElement {
  const { portalContainer } = useCatalog();
  return (
    <PreviewCardPrimitive.Portal container={portalContainer ?? undefined} {...portalProps}>
      <PreviewCardPrimitive.Positioner
        collisionBoundary={portalContainer ?? undefined}
        positionMethod={portalContainer ? "fixed" : undefined}
        align={align}
        anchor={anchor}
        className="z-50"
        data-slot="preview-card-positioner"
        sideOffset={sideOffset}
      >
        <PreviewCardPrimitive.Popup
          className={cn(
            "relative flex w-64 origin-(--transform-origin) text-balance rounded-lg border bg-popover not-dark:bg-clip-padding p-4 text-popover-foreground text-sm shadow-(--shadow-lg) transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] data-[ending-style]:scale-98 data-[starting-style]:scale-98 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
            className,
          )}
          data-slot="preview-card-content"
          {...props}
        >
          {children}
        </PreviewCardPrimitive.Popup>
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
}

export {
  PreviewCardPrimitive,
  PreviewCard as HoverCard,
  PreviewCardTrigger as HoverCardTrigger,
  PreviewCardPopup as HoverCardContent,
};

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  PreviewCard as OriginPreviewCard,
  PreviewCardTrigger as OriginPreviewCardTrigger,
  PreviewCardPopup as OriginPreviewCardPopup,
  PreviewCard as OriginHoverCard,
  PreviewCardTrigger as OriginHoverCardTrigger,
  PreviewCardPopup as OriginHoverCardContent,
};
