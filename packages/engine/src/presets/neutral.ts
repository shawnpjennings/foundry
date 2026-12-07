// Neutral preset — shadcn stock (Vega, base colour neutral, Geist), held as data (R3).
//
// Provenance of every value:
// - "stock": shadcn's neutral base colour, https://ui.shadcn.com/r/colors/neutral.json (cssVars, fetched
//   2026-09-29), verbatim; radius 0.625rem and --primary oklch(0.205 0 0) also match the Vega reference
//   render (the exemplar notes).
// - "table": the interaction tables (Neutral rows).
// - "tw": Tailwind CSS v4.3 default theme (theme.css), which shadcn builds on; used where shadcn has
//   no key. Written in shadcn's decimal oklch form.
// - "derived": no document specifies it; chosen here and reported.
import type { Bundle } from "../schema.ts";

const light: Record<string, string> = {
  background: "oklch(1 0 0)", // stock
  card: "oklch(1 0 0)", // stock
  popover: "oklch(1 0 0)", // stock
  muted: "oklch(0.97 0 0)", // stock
  accent: "oklch(0.97 0 0)", // stock
  secondary: "oklch(0.97 0 0)", // stock
  foreground: "oklch(0.145 0 0)", // stock
  "card-foreground": "oklch(0.145 0 0)", // stock
  "popover-foreground": "oklch(0.145 0 0)", // stock
  "muted-foreground": "oklch(0.556 0 0)", // stock
  dim: "oklch(0.556 0 0)", // derived: shadcn's placeholder colour is muted-foreground
  "accent-foreground": "oklch(0.205 0 0)", // stock
  "secondary-foreground": "oklch(0.205 0 0)", // stock
  primary: "oklch(0.205 0 0)", // stock
  "primary-foreground": "oklch(0.985 0 0)", // stock
  highlight: "oklch(0.488 0.243 264.376)", // derived: shadcn's own blue (dark --sidebar-primary, tw blue-700)
  link: "oklch(0.205 0 0)", // derived: shadcn's link button is text-primary
  border: "oklch(0.922 0 0)", // stock
  "border-strong": "oklch(0.708 0 0)", // derived: stock ring value, the stock's strongest line
  input: "oklch(0.922 0 0)", // stock
  ring: "oklch(0.708 0 0)", // stock
  destructive: "oklch(0.577 0.245 27.325)", // stock
  "destructive-foreground": "oklch(1 0 0)", // table: "text white" (shadcn text-white)
  "destructive-muted": "oklch(0.971 0.013 17.38)", // tw red-50
  success: "oklch(0.627 0.194 149.214)", // tw green-600
  "success-foreground": "oklch(0.145 0 0)", // derived: the higher-contrast of Canvas/Text (6.15)
  "success-muted": "oklch(0.982 0.018 155.826)", // tw green-50
  warning: "oklch(0.666 0.179 58.318)", // tw amber-600
  "warning-foreground": "oklch(0.145 0 0)", // derived: higher-contrast of Canvas/Text (6.20)
  "warning-muted": "oklch(0.987 0.022 95.277)", // tw amber-50
  info: "oklch(0.546 0.245 262.881)", // tw blue-600
  "info-foreground": "oklch(1 0 0)", // derived: higher-contrast of Canvas/Text (5.26)
  "info-muted": "oklch(0.97 0.014 254.604)", // tw blue-50
  "chart-1": "oklch(0.87 0 0)", // stock
  "chart-2": "oklch(0.556 0 0)", // stock
  "chart-3": "oklch(0.439 0 0)", // stock
  "chart-4": "oklch(0.371 0 0)", // stock
  "chart-5": "oklch(0.269 0 0)", // stock
  sidebar: "oklch(0.985 0 0)", // stock
  "sidebar-foreground": "oklch(0.145 0 0)", // stock
  "sidebar-primary": "oklch(0.205 0 0)", // stock
  "sidebar-primary-foreground": "oklch(0.985 0 0)", // stock
  "sidebar-accent": "oklch(0.97 0 0)", // stock
  "sidebar-accent-foreground": "oklch(0.205 0 0)", // stock
  "sidebar-border": "oklch(0.922 0 0)", // stock
  "sidebar-ring": "oklch(0.708 0 0)", // stock
  header: "oklch(1 0 0)", // derived: shadcn's site header is bg-background
  "header-foreground": "oklch(0.145 0 0)", // derived: foreground
  "header-border": "oklch(0.922 0 0)", // derived: border-b uses border
  "code-background": "oklch(0.97 0 0)", // derived: muted
  "code-foreground": "oklch(0.145 0 0)", // derived: foreground
  "code-keyword": "oklch(0.491 0.27 292.581)", // derived: tw violet-700 (6.68 on code-background)
  "code-string": "oklch(0.527 0.154 150.069)", // derived: tw green-700 (4.53)
  "code-comment": "oklch(0.439 0 0)", // derived: tw neutral-600 (7.15; stock muted-foreground is 4.36 here)
  "code-function": "oklch(0.488 0.243 264.376)", // derived: tw blue-700 (6.26)
  "code-number": "oklch(0.553 0.195 38.402)", // derived: tw orange-700 (4.79)
};

const dark: Record<string, string> = {
  background: "oklch(0.145 0 0)", // stock
  card: "oklch(0.205 0 0)", // stock
  popover: "oklch(0.205 0 0)", // stock
  muted: "oklch(0.269 0 0)", // stock
  accent: "oklch(0.269 0 0)", // stock
  secondary: "oklch(0.269 0 0)", // stock
  foreground: "oklch(0.985 0 0)", // stock
  "card-foreground": "oklch(0.985 0 0)", // stock
  "popover-foreground": "oklch(0.985 0 0)", // stock
  "muted-foreground": "oklch(0.708 0 0)", // stock
  dim: "oklch(0.708 0 0)", // derived: muted-foreground
  "accent-foreground": "oklch(0.985 0 0)", // stock
  "secondary-foreground": "oklch(0.985 0 0)", // stock
  primary: "oklch(0.922 0 0)", // stock
  "primary-foreground": "oklch(0.205 0 0)", // stock
  highlight: "oklch(0.707 0.165 254.624)", // derived: tw blue-400, legible under dark primary-foreground
  link: "oklch(0.922 0 0)", // derived: primary
  border: "oklch(1 0 0 / 10%)", // stock
  "border-strong": "oklch(0.556 0 0)", // derived: stock dark ring
  input: "oklch(1 0 0 / 15%)", // stock
  ring: "oklch(0.556 0 0)", // stock
  destructive: "oklch(0.704 0.191 22.216)", // stock
  "destructive-foreground": "oklch(1 0 0)", // table: "text white" (stock also dims the fill to 60% in dark; not modelled)
  "destructive-muted": "oklch(0.258 0.092 26.042)", // tw red-950
  success: "oklch(0.792 0.209 151.711)", // tw green-400
  "success-foreground": "oklch(0.145 0 0)", // derived: higher-contrast of Canvas/Text (11.15)
  "success-muted": "oklch(0.266 0.065 152.934)", // tw green-950
  warning: "oklch(0.828 0.189 84.429)", // tw amber-400
  "warning-foreground": "oklch(0.145 0 0)", // derived (11.53)
  "warning-muted": "oklch(0.279 0.077 45.635)", // tw amber-950
  info: "oklch(0.707 0.165 254.624)", // tw blue-400
  "info-foreground": "oklch(0.145 0 0)", // derived (7.51)
  "info-muted": "oklch(0.282 0.091 267.935)", // tw blue-950
  "chart-1": "oklch(0.87 0 0)", // stock
  "chart-2": "oklch(0.556 0 0)", // stock
  "chart-3": "oklch(0.439 0 0)", // stock
  "chart-4": "oklch(0.371 0 0)", // stock
  "chart-5": "oklch(0.269 0 0)", // stock
  sidebar: "oklch(0.205 0 0)", // stock
  "sidebar-foreground": "oklch(0.985 0 0)", // stock
  "sidebar-primary": "oklch(0.922 0 0)", // decision 36 (2026-10-13): dark primary, as light (shadcn stock was a blue, oklch(0.488 0.243 264.376))
  "sidebar-primary-foreground": "oklch(0.205 0 0)", // decision 36: dark primary-foreground (stock 0.985 would sit on 0.922)
  "sidebar-accent": "oklch(0.269 0 0)", // stock
  "sidebar-accent-foreground": "oklch(0.985 0 0)", // stock
  "sidebar-border": "oklch(1 0 0 / 10%)", // stock
  "sidebar-ring": "oklch(0.556 0 0)", // stock
  header: "oklch(0.145 0 0)", // derived: background
  "header-foreground": "oklch(0.985 0 0)", // derived: foreground
  "header-border": "oklch(1 0 0 / 10%)", // derived: border
  "code-background": "oklch(0.205 0 0)", // derived: card
  "code-foreground": "oklch(0.985 0 0)", // derived: foreground
  "code-keyword": "oklch(0.702 0.183 293.541)", // derived: tw violet-400 (6.28)
  "code-string": "oklch(0.792 0.209 151.711)", // derived: tw green-400 (10.09)
  "code-comment": "oklch(0.708 0 0)", // derived: tw neutral-400 (6.91)
  "code-function": "oklch(0.707 0.165 254.624)", // derived: tw blue-400 (6.79)
  "code-number": "oklch(0.75 0.183 55.934)", // derived: tw orange-400 (7.53)
};

export const neutral: Bundle = {
  name: "Neutral",
  modes: {
    light: { roles: light, unset: false },
    dark: { roles: dark, unset: false },
  },
  tokens: {
    radius: "0.625rem", // stock
    "bw-thin": "1px", // stock (shadcn borders are 1px)
    "bw-default": "1px", // stock
    "bw-heavy": "2px", // derived
    shadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)", // tw shadow-sm (shadcn card)
    "shadow-sm": "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)", // tw
    "shadow-md": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)", // tw
    "shadow-lg": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)", // tw
    "tracking-label": "0em", // table: 0
    "tracking-button": "0em", // table: 0
    "disabled-opacity": "0.5", // table: shadcn opacity 0.5
    "spacing-base": "8px", // derived: the fixtures' "Base unit" sense; on Tailwind's 0.25rem scale that is step 2
    density: "1", // derived
    "font-size-base": "16px", // tw text-base (1rem)
    "type-ratio": "1.25", // derived (major third)
    "font-heading": "Geist, ui-sans-serif, system-ui, sans-serif", // PRD R3 / Vega reference: Geist
    "font-body": "Geist, ui-sans-serif, system-ui, sans-serif", // PRD R3: Geist Sans
    "font-mono": "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace", // PRD R3: Geist Mono
  },
  variants: {
    interaction: "shift", // table
    disabled: "opacity", // table
    focus: "ring", // table
    emphasis: "shadow", // table
    labelCase: "none", // table
    labelFont: "body", // table
    inputFont: "body", // table
  },
  components: {
    tooltip: { arrow: "6px", delay: "700ms", closeDelay: "0ms", font: "body", maxWidth: "none" }, // table: 6px, 700ms
    radio: { radius: "9999px" }, // table: full, always
    avatar: { radius: "9999px" }, // stock: rounded-full
    blockquote: { ruleWidth: "2px", ruleColor: "border", italic: true, size: "body" }, // table + stock: border-l-2, italic
  },
  sidebar: { width: "16rem", menu: "solid", menuAccent: "subtle" }, // stock SIDEBAR_WIDTH; shadcn/create defaults
  header: { height: "3.5rem", sticky: true }, // derived: shadcn site header (h-14, sticky top-0)
  icons: { library: "lucide" }, // stock
  custom: {},
  rules: [],
  prose: {},
};
