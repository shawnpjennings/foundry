// Kibo UI Pill — installed with shadcn@4.21.0 from @kibo-ui/pill (MIT). Foundry patch (foundry-mnp):
//   - Avatar, Badge and Button re-pointed at the catalog's core files. The stock pill corner (`rounded-full`) is
//     dropped from the pill and its button, so they take the badge's and the button's corner (as K4's announcement);
//     the button's `hover:bg-foreground/5` is dropped (the ghost family draws its hover).
//   - Indicator dots and the delta's arrows: emerald / rose / amber / sky → `success` / `destructive` / `warning` /
//     `info`; the dots' `rounded-full` → `rounded-4xl` (the ladder's top step).
//   - lucide icons → the catalog Icon (PillIcon's `icon` names a glyph); the avatar group's overlap mask stop `white`
//     → currentColor (a mask reads alpha only).
import { Icon, type IconGlyph } from "@foundry/catalog/components/icon";
import type { ComponentProps, ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@foundry/catalog/components/ui/avatar";
import { Badge } from "@foundry/catalog/components/ui/badge";
import { Button } from "@foundry/catalog/components/ui/button";
import { cn } from "@foundry/catalog/lib/utils";

export type PillProps = ComponentProps<typeof Badge> & {
  themed?: boolean;
};

export const Pill = ({
  variant = "secondary",
  themed = false,
  className,
  ...props
}: PillProps) => (
  <Badge
    className={cn("h-auto gap-2 px-3 py-1.5 font-normal", className)}
    variant={variant}
    {...props}
  />
);

export type PillAvatarProps = ComponentProps<typeof AvatarImage> & {
  fallback?: string;
};

export const PillAvatar = ({
  fallback,
  className,
  ...props
}: PillAvatarProps) => (
  <Avatar className={cn("-ml-1 h-4 w-4", className)}>
    <AvatarImage {...props} />
    <AvatarFallback>{fallback}</AvatarFallback>
  </Avatar>
);

export type PillButtonProps = ComponentProps<typeof Button>;

export const PillButton = ({ className, ...props }: PillButtonProps) => (
  <Button
    className={cn(
      "-my-2 -mr-2 size-6 p-0.5",
      className
    )}
    size="icon"
    variant="ghost"
    {...props}
  />
);

export type PillStatusProps = {
  children: ReactNode;
  className?: string;
};

export const PillStatus = ({
  children,
  className,
  ...props
}: PillStatusProps) => (
  <div
    className={cn(
      "flex items-center gap-2 border-r pr-2 font-medium",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export type PillIndicatorProps = {
  variant?: "success" | "error" | "warning" | "info";
  pulse?: boolean;
};

export const PillIndicator = ({
  variant = "success",
  pulse = false,
}: PillIndicatorProps) => (
  <span className="relative flex size-2">
    {pulse && (
      <span
        className={cn(
          "absolute inline-flex h-full w-full animate-ping rounded-4xl opacity-75",
          variant === "success" && "bg-success",
          variant === "error" && "bg-destructive",
          variant === "warning" && "bg-warning",
          variant === "info" && "bg-info"
        )}
      />
    )}
    <span
      className={cn(
        "relative inline-flex size-2 rounded-4xl",
        variant === "success" && "bg-success",
        variant === "error" && "bg-destructive",
        variant === "warning" && "bg-warning",
        variant === "info" && "bg-info"
      )}
    />
  </span>
);

export type PillDeltaProps = {
  className?: string;
  delta: number;
};

export const PillDelta = ({ className, delta }: PillDeltaProps) => {
  if (!delta) {
    return (
      <Icon
        aria-label="No change"
        className={cn("size-3 text-muted-foreground", className)}
        data-foundry-icon="functional"
        name="minus"
      />
    );
  }

  if (delta > 0) {
    return (
      <Icon
        aria-label="Up"
        className={cn("size-3 text-success", className)}
        data-foundry-icon="functional"
        name="chevron-up"
      />
    );
  }

  return (
    <Icon
      aria-label="Down"
      className={cn("size-3 text-destructive", className)}
      data-foundry-icon="functional"
      name="chevron-down"
    />
  );
};

export type PillIconProps = {
  icon: IconGlyph;
  className?: string;
};

export const PillIcon = ({ icon, className, ...props }: PillIconProps) => (
  <Icon
    className={cn("size-3 text-muted-foreground", className)}
    data-foundry-icon="decorative"
    name={icon}
    size={12}
    {...props}
  />
);

export type PillAvatarGroupProps = {
  children: ReactNode;
  className?: string;
};

export const PillAvatarGroup = ({
  children,
  className,
  ...props
}: PillAvatarGroupProps) => (
  <div
    className={cn(
      "-space-x-1 flex items-center",
      "[&>*:not(:first-of-type)]:[mask-image:radial-gradient(circle_9px_at_-4px_50%,transparent_99%,currentColor_100%)]",
      className
    )}
    {...props}
  >
    {children}
  </div>
);
