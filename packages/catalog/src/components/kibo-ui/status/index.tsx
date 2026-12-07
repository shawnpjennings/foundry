// Kibo UI Status — installed with shadcn@4.21.0 from @kibo-ui/status (MIT). Foundry patch (K4, foundry-mwz):
// Badge re-pointed at the catalog's core badge (J12: the item's `badge` dependency is not installed
// over it); the four status dots read the status roles (success, destructive, info, warning) instead
// of Tailwind palette hues (emerald/red/blue/amber-500).
import type { ComponentProps, HTMLAttributes } from "react";
import { Badge } from "@foundry/catalog/components/ui/badge";
import { cn } from "@foundry/catalog/lib/utils";

export type StatusProps = ComponentProps<typeof Badge> & {
  status: "online" | "offline" | "maintenance" | "degraded";
};

export const Status = ({ className, status, ...props }: StatusProps) => (
  <Badge
    className={cn("flex items-center gap-2", "group", status, className)}
    variant="secondary"
    {...props}
  />
);

export type StatusIndicatorProps = HTMLAttributes<HTMLSpanElement>;

export const StatusIndicator = ({
  className,
  ...props
}: StatusIndicatorProps) => (
  <span className="relative flex h-2 w-2" {...props}>
    <span
      className={cn(
        "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
        "group-[.online]:bg-success",
        "group-[.offline]:bg-destructive",
        "group-[.maintenance]:bg-info",
        "group-[.degraded]:bg-warning"
      )}
    />
    <span
      className={cn(
        "relative inline-flex h-2 w-2 rounded-full",
        "group-[.online]:bg-success",
        "group-[.offline]:bg-destructive",
        "group-[.maintenance]:bg-info",
        "group-[.degraded]:bg-warning"
      )}
    />
  </span>
);

export type StatusLabelProps = HTMLAttributes<HTMLSpanElement>;

export const StatusLabel = ({
  className,
  children,
  ...props
}: StatusLabelProps) => (
  <span className={cn("text-muted-foreground", className)} {...props}>
    {children ?? (
      <>
        <span className="hidden group-[.online]:block">Online</span>
        <span className="hidden group-[.offline]:block">Offline</span>
        <span className="hidden group-[.maintenance]:block">Maintenance</span>
        <span className="hidden group-[.degraded]:block">Degraded</span>
      </>
    )}
  </span>
);
