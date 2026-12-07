// Kibo UI Announcement — installed with shadcn@4.21.0 from @kibo-ui/announcement (MIT). Foundry patch
// (K4, foundry-mwz): Badge re-pointed at the catalog's core badge; shadows read the bundle's
// elevation tokens (--shadow-sm / --shadow-md) instead of Tailwind's stock shadows. foundry-2w6: the stock pill
// (rounded-full) is gone, so the announcement takes the badge's corner (radius × 2.6, families.css) and its tag the
// same step of the ladder (rounded-4xl): square in a square theme.
import type { ComponentProps, HTMLAttributes } from "react";
import { Badge } from "@foundry/catalog/components/ui/badge";
import { cn } from "@foundry/catalog/lib/utils";

export type AnnouncementProps = ComponentProps<typeof Badge> & {
  themed?: boolean;
};

export const Announcement = ({
  variant = "outline",
  themed = false,
  className,
  ...props
}: AnnouncementProps) => (
  <Badge
    className={cn(
      "group max-w-full gap-2 bg-background px-3 py-0.5 font-medium shadow-(--shadow-sm) transition-all",
      "hover:shadow-(--shadow-md)",
      themed && "announcement-themed border-foreground/5",
      className
    )}
    variant={variant}
    {...props}
  />
);

export type AnnouncementTagProps = HTMLAttributes<HTMLDivElement>;

export const AnnouncementTag = ({
  className,
  ...props
}: AnnouncementTagProps) => (
  <div
    className={cn(
      "-ml-2.5 shrink-0 truncate rounded-4xl bg-foreground/5 px-2.5 py-1 text-xs",
      "group-[.announcement-themed]:bg-background/60",
      className
    )}
    {...props}
  />
);

export type AnnouncementTitleProps = HTMLAttributes<HTMLDivElement>;

export const AnnouncementTitle = ({
  className,
  ...props
}: AnnouncementTitleProps) => (
  <div
    className={cn("flex items-center gap-1 truncate py-1", className)}
    {...props}
  />
);
