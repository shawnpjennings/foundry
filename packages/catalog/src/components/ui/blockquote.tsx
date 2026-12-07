// Blockquote — Foundry's own (K2, foundry-uzl; I-18): shadcn has no blockquote item, only the typography recipe
// (`border-l-2 pl-6 italic`). Here the recipe is the bundle's `components.blockquote` setting (INTERACTION_TABLES
// "blockquote"): the left rule's width (a border-width token or a length) and colour (a role), italic or not, and
// the text size (body, or one step up the type scale), read as the `--cmp-blockquote-*` properties in families.css.
// Neutral: 2px border, italic. RawBlock: bw-heavy foreground, upright. VoiceBox: 4px highlight, italic, large.
import * as React from "react"
import { cn } from "cn"

function Blockquote({ className, ...props }: React.ComponentProps<"blockquote">) {
  return (
    <blockquote
      data-slot="blockquote"
      className={cn(className)}
      {...props}
    />
  )
}

function BlockquoteCaption({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="blockquote-caption"
      className={cn("mt-2 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Blockquote, BlockquoteCaption }
