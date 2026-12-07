"use client";

import type { ComponentProps } from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { mono } from "./surfaces";

export interface TimingStat {
  label: string;
  value: string;
}

export function MessageTiming({
  stats,
  streaming,
  className,
  ...props
}: Omit<ComponentProps<"div">, "children" | "stats" | "streaming"> & {
  stats: readonly TimingStat[];
  streaming?: boolean;
}) {
  return (
    <div
      data-slot="message-timing"
      className={cn(
        "fade-in animate-in flex w-full max-w-sm flex-wrap items-center gap-x-3 gap-y-1 duration-500",
        className,
      )}

      {...props}
    >
      {stats.map((stat) => (
        <span key={stat.label} className="flex items-baseline gap-1">
          <span className={cn(mono, "text-foreground/25")}>{stat.label}</span>
          <span
            className={cn(
              mono,
              "tabular-nums",
              streaming
                ? "text-highlight"
                : "text-foreground/50",
            )}
          >
            {stat.value}
          </span>
        </span>
      ))}
    </div>
  );
}

// Foundry (foundry-d16): also exported under a prefixed name, so a page that holds the AUI connected item of the same
// name (the export's proof page) can hold this one too (as Origin's and Kibo's prefixed names, foundry-77j).
export { MessageTiming as ElementsMessageTiming };
