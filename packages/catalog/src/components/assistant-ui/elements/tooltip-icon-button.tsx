"use client";

// assistant-ui TooltipIconButton — installed with shadcn@4.21.0 from https://r.assistant-ui.com/styles/base-vega/tooltip-icon-button.json (MIT;
// Base UI flavor). Foundry patch (K4, foundry-mwz): its `tooltip` and `button` dependencies are the
// catalog's core ones (J12: the CLI's stock copies were not installed over them).

import { type ComponentPropsWithRef, forwardRef } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@foundry/catalog/components/ui/tooltip";
import { Button } from "@foundry/catalog/components/ui/button";
import { cn } from "@foundry/catalog/lib/utils";

export type TooltipIconButtonProps = ComponentPropsWithRef<typeof Button> & {
  tooltip: string;
  side?: "top" | "bottom" | "left" | "right";
};

export const TooltipIconButton = forwardRef<
  HTMLButtonElement,
  TooltipIconButtonProps
>(({ children, tooltip, side = "bottom", className, ...rest }, ref) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              {...rest}
              className={cn(
                "aui-button-icon size-6 p-1 active:scale-90",
                className,
              )}
              ref={ref}
            />
          }
        >
          {children}
          <span className="aui-sr-only sr-only">{tooltip}</span>
        </TooltipTrigger>
        <TooltipContent side={side}>{tooltip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

TooltipIconButton.displayName = "TooltipIconButton";
