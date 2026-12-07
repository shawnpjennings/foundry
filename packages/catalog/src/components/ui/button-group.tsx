// Button group — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (foundry-77j): the group joins
// the catalog's own buttons, inputs and selects (their families draw them); its text cell drops the stock `shadow-xs`
// and reads the muted roles and the radius ladder. The group's outer end takes the members' own corner, var(--radius)
// (stock `rounded-r-md` / `rounded-b-md` is the ladder's 0.8 × radius here, so the last button's outer corners were
// smaller than the first's; foundry-ffd).
// The text cell takes the secondary button's resting look (`button-secondary@rest`: fill, border colour, label type; no
// hover, press or focus), so it matches the buttons beside it in every preset: borderless in Neutral, ruled in RawBlock
// (2026-10-13). Its border is the bundle's default width (`--bw-default`), like the buttons'; the members'
// shared borders are `!important` (like the outer corners), so a table cell that sets the border shorthand (RawBlock's
// bw-default border, unlayered) cannot draw the dropped border back: every divider was two borders wide (foundry-bst).
// A focused member keeps its leading border, pulled over its neighbour's by --bw-default (and raised above it): the
// seam stays one line and nothing moves, and a focus that grows the border (RawBlock's border-grow) shows on all four
// sides (foundry-1pe; the drop alone also dropped that focus edge). No variant attribute: the export is compiled.
// Its bare presence variants (`data-ending-style:` and the like) are written in Tailwind's bracket form
// (`data-[ending-style]:`, the same `&[data-ending-style]` selector), so the export's tailwind.css needs no definition for them.
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Separator } from "@foundry/catalog/components/ui/separator"

const buttonGroupVariants = cva(
  "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-(--radius) [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "*:data-[slot]:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-(--radius)! [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]:not(:focus-visible)]:border-l-0! [&>[data-slot]~[data-slot]:focus-visible]:-ml-(--bw-default)",
        vertical:
          "flex-col *:data-[slot]:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-(--radius)! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]:not(:focus-visible)]:border-t-0! [&>[data-slot]~[data-slot]:focus-visible]:-mt-(--bw-default)",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "data-family": "button-secondary@rest",
        className: cn(
          "flex items-center gap-2 rounded-md border border-(length:--bw-default) border-transparent bg-muted px-2.5 text-sm font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className
        ),
      } as React.ComponentProps<"div">,
      props
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  })
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-input data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
