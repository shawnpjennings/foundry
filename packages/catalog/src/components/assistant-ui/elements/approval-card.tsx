"use client";

// assistant-ui Elements ApprovalCard — installed with shadcn@4.21.0 from https://r.assistant-ui.com/styles/base-vega/elements-approval-card.json
// (MIT; Base UI flavor). Foundry patch (K4, foundry-mwz): the done check reads `success` (was
// emerald-500); the card's fixed 20px corner and 13.5px title follow the bundle (rounded-2xl = radius
// × 1.8, text-sm); icon markers (every icon here sits beside words that say the same: decorative). U7: icons from
// the bundle's set through Iconify (../../icon). foundry-2w6: Deny, Always allow and Allow once are the catalog's
// Button (ghost, ghost, primary) instead of the stock pills (rounded-full, sentence case, body font, an ink fill),
// so they take the bundle's radius, label case, label font, primary and states like every other button. A label may
// wrap (a narrow card, an uppercase heading font): one line keeps the stock 32px height.

import type { ComponentProps } from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/ui/button";
import { field, paper } from "./surfaces";

export type ApprovalState = "request" | "running" | "done" | "denied";

/** The actions' labels wrap rather than overflow the card. */
const wrap = "h-auto min-h-8 max-w-full py-0.5 text-center whitespace-normal";

export function ApprovalCard({
  state,
  command,
  title,
  subtitle,
  onAllowOnce,
  onAlwaysAllow,
  onDeny,
  className,
  ...props
}: Omit<
  ComponentProps<"div">,
  | "children"
  | "state"
  | "command"
  | "title"
  | "subtitle"
  | "onAllowOnce"
  | "onAlwaysAllow"
  | "onDeny"
> & {
  state: ApprovalState;
  command: string;
  title: string;
  subtitle: string;
  onAllowOnce?: () => void;
  onAlwaysAllow?: () => void;
  onDeny?: () => void;
}) {
  return (
    <div
      data-slot="approval-card"
      className={cn(
        paper,
        "flex w-full max-w-sm flex-col gap-3.5 rounded-2xl p-4",
        className,
      )}

      {...props}
    >
      <div className="flex items-center gap-3">
        <span className="bg-foreground/[0.05] text-foreground/45 flex size-9 shrink-0 items-center justify-center rounded-xl">
          <Icon name="terminal" className="size-4" data-foundry-icon="decorative" />
        </span>
        <div className="flex flex-col">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-foreground/45 text-xs">{subtitle}</p>
        </div>
      </div>

      <div
        className={cn(
          field,
          "text-foreground/70 rounded-xl px-3.5 py-2.5 font-mono text-xs",
        )}
      >
        {command}
      </div>

      <div className="flex min-h-8 flex-wrap items-center justify-end gap-2">
        {state === "request" ? (
          <>
            {onDeny && (
              <Button type="button" variant="ghost" size="sm" className={wrap} onClick={onDeny}>
                Deny
              </Button>
            )}
            {onAlwaysAllow && (
              <Button type="button" variant="ghost" size="sm" className={wrap} onClick={onAlwaysAllow}>
                Always allow
              </Button>
            )}
            {onAllowOnce && (
              <Button type="button" size="sm" className={wrap} onClick={onAllowOnce}>
                Allow once
              </Button>
            )}
          </>
        ) : (
          <div
            key={state}
            className="fade-in animate-in text-foreground/55 flex items-center gap-2 text-xs duration-300"
          >
            {state === "running" ? (
              <>
                <Icon name="spinner" className="text-foreground/45 size-3.5 animate-spin" data-foundry-icon="decorative" />
                Approved, running
              </>
            ) : state === "denied" ? (
              <>
                <Icon name="x" className="text-foreground/45 size-3.5" data-foundry-icon="decorative" />
                Denied
              </>
            ) : (
              <>
                <Icon name="check" className="size-3.5 text-success" data-foundry-icon="decorative" />
                Finished with exit 0
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
