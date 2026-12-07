"use client"

// Input OTP — installed with shadcn@4.21.0 (base-vega, input-otp), adapted for Foundry (foundry-77j): the joined slots
// draw their lines at the theme's default border width (`--bw-default`, the inputs' line) on the input role, without
// the stock `shadow-xs`; the active slot keeps shadcn's ring on the ring role; the separator dash is the catalog's
// Icon (decorative: the groups already read as separate). The separator keeps its width when icon library `none` hides
// the dash, so the two groups never touch and double their borders (foundry-bst). input-otp styles its transparent input inline with
// `font-family: monospace` (no theme holds it): `font-mono!` gives it the bundle's mono font instead. input-otp also adds
// a <style id="input-otp-style"> to the page on first mount unless an element with that id exists (it has no option to
// turn it off): one is seeded here (an empty <template>), and the five rules it would add ship as the input's own classes
// (selection and autofill transparent, the iOS spacing fix, the next sibling clickable), so the item brings no
// stylesheet of its own to a project (E10: the project's stylesheets only).
import * as React from "react"
import { cn } from "cn"
import { OTPInput, OTPInputContext } from "input-otp"
import { Icon } from "@foundry/catalog/components/icon"

if (typeof document !== "undefined" && !document.getElementById("input-otp-style")) {
  const seed = document.createElement("template")
  seed.id = "input-otp-style"
  document.head.appendChild(seed)
}

/** input-otp's own rules for its transparent input, as classes (they were its injected stylesheet). */
const INPUT_OTP_RULES = [
  "selection:bg-transparent! selection:text-transparent!",
  "autofill:bg-transparent! autofill:text-transparent! autofill:border-transparent! autofill:opacity-0! autofill:shadow-none! autofill:[-webkit-text-fill-color:transparent]!",
  "supports-[-webkit-touch-callout:none]:tracking-[-.6em]! supports-[-webkit-touch-callout:none]:font-thin! supports-[-webkit-touch-callout:none]:[font-stretch:ultra-condensed] supports-[-webkit-touch-callout:none]:[font-optical-sizing:none]! supports-[-webkit-touch-callout:none]:left-[-1px]! supports-[-webkit-touch-callout:none]:right-px!",
  "[&+*]:pointer-events-auto!",
].join(" ")

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "cn-input-otp flex items-center has-disabled:opacity-50",
        containerClassName
      )}
      spellCheck={false}
      className={cn("font-mono! disabled:cursor-not-allowed", INPUT_OTP_RULES, className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn(
        "flex items-center rounded-md has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex size-9 items-center justify-center border-input [border-block-width:var(--bw-default)] [border-inline-end-width:var(--bw-default)] text-sm transition-all outline-none first:rounded-l-md first:[border-inline-start-width:var(--bw-default)] last:rounded-r-md aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-3 data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:bg-input/30 dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex min-w-4 items-center justify-center [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <Icon name="minus" data-foundry-icon="decorative" />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
