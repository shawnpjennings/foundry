"use client";

// Origin UI (coss ui) Pagination — installed with shadcn@4.21.0 from @coss/pagination (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `origin-pagination` (shadcn core has `pagination`). Foundry
// patch: each link takes a button family (`button-ghost`, the current page `button-secondary` with `aria-current`),
// since coss's buttonVariants carry no look here (./button); chevrons and the ellipsis → the catalog's Icon.
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Icon } from "@foundry/catalog/components/icon";
import type * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { type Button, buttonVariants } from "@foundry/catalog/components/origin/button";

export function Pagination({
  className,
  ...props
}: React.ComponentProps<"nav">): React.ReactElement {
  return (
    <nav
      aria-label="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      data-slot="pagination"
      {...props}
    />
  );
}

export function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">): React.ReactElement {
  return (
    <ul
      className={cn("flex flex-row items-center gap-1", className)}
      data-slot="pagination-content"
      {...props}
    />
  );
}

export function PaginationItem({
  ...props
}: React.ComponentProps<"li">): React.ReactElement {
  return <li data-slot="pagination-item" {...props} />;
}

export type PaginationLinkProps = {
  isActive?: boolean;
  size?: React.ComponentProps<typeof Button>["size"];
} & useRender.ComponentProps<"a">;

export function PaginationLink({
  className,
  isActive,
  size = "icon",
  render,
  ...props
}: PaginationLinkProps): React.ReactElement {
  const defaultProps = {
    "aria-current": isActive ? ("page" as const) : undefined,
    className: render
      ? className
      : cn(
          buttonVariants({
            size,
            variant: isActive ? "outline" : "ghost",
          }),
          className,
        ),
    "data-active": isActive,
    "data-slot": "pagination-link",
    "data-family": render ? undefined : isActive ? "button-secondary" : "button-ghost",
  };

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(defaultProps, props),
    render,
  });
}

export function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>): React.ReactElement {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      className={cn("max-sm:aspect-square max-sm:p-0", className)}
      size="default"
      {...props}
    >
      <Icon name="chevron-left" data-foundry-icon="functional" className="sm:-ms-1" />
      <span className="max-sm:hidden">Previous</span>
    </PaginationLink>
  );
}

export function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>): React.ReactElement {
  return (
    <PaginationLink
      aria-label="Go to next page"
      className={cn("max-sm:aspect-square max-sm:p-0", className)}
      size="default"
      {...props}
    >
      <span className="max-sm:hidden">Next</span>
      <Icon name="chevron-right" data-foundry-icon="functional" className="sm:-me-1" />
    </PaginationLink>
  );
}

export function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      aria-hidden
      className={cn("flex min-w-7 justify-center", className)}
      data-slot="pagination-ellipsis"
      {...props}
    >
      <Icon name="more" data-foundry-icon="functional" className="size-5 sm:size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Pagination as OriginPagination,
  PaginationContent as OriginPaginationContent,
  PaginationItem as OriginPaginationItem,
  PaginationLink as OriginPaginationLink,
  PaginationPrevious as OriginPaginationPrevious,
  PaginationNext as OriginPaginationNext,
  PaginationEllipsis as OriginPaginationEllipsis,
};
