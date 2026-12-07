"use client";

import type { ComponentProps } from "react";
import { RefreshCwIcon } from "../utils/icons";
import { cn } from "@foundry/catalog/lib/utils";
import { ghostButton, mono, paper, ShimmerLabel } from "./surfaces";

const DOTS = Array.from({ length: 64 }, (_, i) => i);

export function ImageGeneration({
  prompt,
  generating,
  onRegenerate,
  className,
  ...props
}: Omit<
  ComponentProps<"div">,
  "children" | "prompt" | "generating" | "onRegenerate"
> & {
  prompt: string;
  generating: boolean;
  onRegenerate?: () => void;
}) {
  return (
    <div
      data-slot="image-generation"
      className={cn("flex w-52 flex-col gap-2.5", className)}

      {...props}
    >
      <div
        className={cn(
          paper,
          "relative aspect-square w-full overflow-hidden rounded-2xl",
        )}
      >
        <div
          className="absolute inset-0 grid grid-cols-8 place-items-center p-6"
          aria-hidden
        >
          {DOTS.map((dot) => {
            const row = Math.floor(dot / 8);
            const col = dot % 8;
            return (
              <span
                key={dot}
                className={cn(
                  "bg-foreground/20 size-1 rounded-[var(--cmp-radio-radius,9999px)] transition-opacity duration-500",
                  generating
                    ? "animate-pulse motion-reduce:animate-none"
                    : "opacity-0",
                )}
                style={{ animationDelay: `${(row + col) * 90}ms` }}
              />
            );
          })}
        </div>
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 transition-[opacity,filter] duration-1000 ease-out motion-reduce:transition-none",
            generating ? "opacity-0 blur-xl" : "blur-0 opacity-100",
          )}
          style={{
            background:
              "radial-gradient(120% 90% at 20% 100%, var(--chart-1) 0%, transparent 55%), radial-gradient(110% 80% at 85% 90%, color-mix(in oklab, var(--chart-2) 80%, transparent) 0%, transparent 60%), radial-gradient(130% 100% at 60% 0%, var(--chart-3) 0%, color-mix(in oklab, var(--chart-4) 90%, transparent) 45%, transparent 75%), linear-gradient(to top, var(--chart-5), var(--chart-3))",
          }}
        />
        <span
          className={cn(
            mono,
            "absolute end-2.5 top-2.5 tabular-nums",
            generating ? "text-foreground/35" : "text-background/80",
          )}
        >
          1024 × 1024
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-foreground/45 min-w-0 flex-1 truncate text-xs">
          {generating ? (
            <ShimmerLabel className="relative">Generating</ShimmerLabel>
          ) : (
            prompt
          )}
        </p>
        {onRegenerate && (
          <button
            type="button"
            aria-label="Regenerate image"
            aria-hidden={generating || undefined}
            disabled={generating}
            onClick={onRegenerate}
            className={cn(
              ghostButton,
              "size-6 shrink-0",
              generating && "pointer-events-none opacity-0",
            )}
          >
            <RefreshCwIcon className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}
