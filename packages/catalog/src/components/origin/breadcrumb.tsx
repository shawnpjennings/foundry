// Origin UI (coss ui) Breadcrumb — installed with shadcn@4.21.0 from @coss/breadcrumb (MIT, Base UI
// flavor) into components/origin. Foundry patch (K4, foundry-mwz): icon markers only — the
// separator chevron is decorative (the list says the order), the ellipsis is functional (it stands for
// the collapsed items). U7 (foundry-ldf): both drawn from the bundle's icon set through Iconify (../icon).
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { Icon } from "@foundry/catalog/components/icon";

export function Breadcrumb({
  ...props
}: React.ComponentProps<"nav">): React.ReactElement {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />;
}

export function BreadcrumbList({
  className,
  ...props
}: React.ComponentProps<"ol">): React.ReactElement {
  return (
    <ol
      className={cn(
        "wrap-break-word flex flex-wrap items-center gap-1.5 text-muted-foreground text-sm sm:gap-2.5",
        className,
      )}
      data-slot="breadcrumb-list"
      {...props}
    />
  );
}

export function BreadcrumbItem({
  className,
  ...props
}: React.ComponentProps<"li">): React.ReactElement {
  return (
    <li
      className={cn("inline-flex items-center gap-1.5", className)}
      data-slot="breadcrumb-item"
      {...props}
    />
  );
}

export function BreadcrumbLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">): React.ReactElement {
  const defaultProps = {
    className: cn("transition-colors hover:text-foreground", className),
    "data-slot": "breadcrumb-link",
  };

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(defaultProps, props),
    render,
  });
}

export function BreadcrumbPage({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      aria-current="page"
      className={cn("font-normal text-foreground", className)}
      data-slot="breadcrumb-page"
      {...props}
    />
  );
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">): React.ReactElement {
  return (
    <li
      aria-hidden="true"
      className={cn("opacity-80 [&>svg]:size-4", className)}
      data-slot="breadcrumb-separator"
      role="presentation"
      {...props}
    >
      {children ?? <Icon name="chevron-right" data-foundry-icon="decorative" />}
    </li>
  );
}

export function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      aria-hidden="true"
      className={className}
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      {...props}
    >
      <Icon name="more" className="size-4" data-foundry-icon="functional" />
      <span className="sr-only">More</span>
    </span>
  );
}

// Prefixed names too (foundry-77j): shadcn core has its own Breadcrumb, so a page can hold both (the export's proof page does).
export {
  Breadcrumb as OriginBreadcrumb,
  BreadcrumbEllipsis as OriginBreadcrumbEllipsis,
  BreadcrumbItem as OriginBreadcrumbItem,
  BreadcrumbLink as OriginBreadcrumbLink,
  BreadcrumbList as OriginBreadcrumbList,
  BreadcrumbPage as OriginBreadcrumbPage,
  BreadcrumbSeparator as OriginBreadcrumbSeparator,
};
