"use client";

// Origin UI (coss ui) Progress — installed with shadcn@4.21.0 from @coss/progress (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-progress` (shadcn core has `progress`). Foundry patch: the track's stock
// `rounded-full` dropped: it takes the theme's radius (families.css `[data-slot=progress-track]`, as the core
// progress).
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Progress({
  className,
  children,
  ...props
}: ProgressPrimitive.Root.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Root
      className={cn("flex w-full flex-col gap-2", className)}
      data-slot="progress"
      {...props}
    >
      {children ? (
        children
      ) : (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  );
}

export function ProgressLabel({
  className,
  ...props
}: ProgressPrimitive.Label.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Label
      className={cn("font-medium text-sm", className)}
      data-slot="progress-label"
      {...props}
    />
  );
}

export function ProgressTrack({
  className,
  ...props
}: ProgressPrimitive.Track.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "block h-1.5 w-full overflow-hidden bg-input",
        className,
      )}
      data-slot="progress-track"
      {...props}
    />
  );
}

export function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Indicator
      className={cn("bg-primary transition-all duration-500", className)}
      data-slot="progress-indicator"
      {...props}
    />
  );
}

export function ProgressValue({
  className,
  ...props
}: ProgressPrimitive.Value.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Value
      className={cn("text-sm tabular-nums", className)}
      data-slot="progress-value"
      {...props}
    />
  );
}

export { ProgressPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Progress as OriginProgress,
  ProgressLabel as OriginProgressLabel,
  ProgressTrack as OriginProgressTrack,
  ProgressIndicator as OriginProgressIndicator,
  ProgressValue as OriginProgressValue,
};
