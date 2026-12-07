// RawBlock preset — fixtures/design-md/rawblock.DESIGN.md held as data (R3). Faithful, not corrected:
// the contrast failures of the source stay (PRD contrast oracle); flagging them is E5's job.
//
// Provenance of every value:
// - "fixture": stated by rawblock.DESIGN.md (section named).
// - "table": the interaction tables (RawBlock / invert / muted-fill / border-grow rows).
// - "fallback": the fixture is silent; the value is the schema's role fallback (ROLES[].fallback),
//   so an importer completing roles the same way lands on the same value.
// - "derived": the fixture is silent and the fallback would contradict it; chosen here and reported.
// The fixture never defines content-secondary / content-tertiary (undefined references, PRD oracle), so
// muted-foreground and dim fall back to Text.
import type { Bundle } from "../schema.ts";

const light: Record<string, string> = {
  background: "#FFFFFF", // fixture Colors: White / Surface Base
  card: "#F5F5F5", // table: muted-fill inputs "fill card (#F5F5F5)" (fixture's disabled background); the Card component itself fills with background
  popover: "#FFFFFF", // derived: raised surfaces are white fills with black borders (Cards, Chips)
  muted: "#F0F0F0", // fixture Inputs: surface-sunken
  accent: "#000000", // derived: rule 3, full inversion for hover/active (a highlighted menu item is inverted like an active list item)
  secondary: "#FFFFFF", // fixture Buttons/Secondary: white fill
  foreground: "#000000", // fixture Colors: Black, text
  "card-foreground": "#000000", // fallback
  "popover-foreground": "#000000", // fallback
  "muted-foreground": "#000000", // fallback (content-secondary is undefined in the fixture)
  dim: "#000000", // fallback (content-tertiary is undefined in the fixture)
  "accent-foreground": "#FFFFFF", // derived: the inverse of accent
  "secondary-foreground": "#000000", // fixture Buttons/Secondary: black text
  primary: "#000000", // fixture Buttons/Primary: black fill
  "primary-foreground": "#FFFFFF", // fixture Buttons/Primary: white text
  highlight: "#000000", // fallback (no editorial accent in the fixture)
  link: "#0000FF", // fixture Colors: Blue, links only
  border: "#000000", // fixture Colors: Black, borders
  "border-strong": "#000000", // fallback
  input: "#000000", // fixture Inputs: 3px black border
  ring: "#000000", // fixture Inputs/Checkboxes: focus is a 5px black border
  destructive: "#FF0000", // fixture Colors: Error
  "destructive-foreground": "#FFFFFF", // fixture Buttons/Destructive: white text
  "destructive-muted": "#FFFFFF", // fixture Status Chip/Error: #FFFFFF fill
  success: "#008000", // fixture Colors: Success
  "success-foreground": "#FFFFFF", // fallback (also the higher-contrast choice, 5.14)
  "success-muted": "#FFFFFF", // fixture Status Chip/Active: #FFFFFF fill
  warning: "#FFA500", // fixture Colors: Warning
  "warning-foreground": "#000000", // derived: higher-contrast of Canvas/Text (10.63; white would be 1.97)
  "warning-muted": "#FFFFFF", // fixture Status Chip/Warning: #FFFFFF fill
  info: "#0000FF", // fixture Colors: Info
  "info-foreground": "#FFFFFF", // fallback (8.59)
  "info-muted": "#FFFFFF", // fixture Status Chip/Default: #FFFFFF fill
  "chart-1": "#CCCCCC", // derived: a web-safe grey ladder, light→dark like shadcn's stock charts;
  "chart-2": "#999999", //   rule 6 reserves blue for links and the status hues carry meaning,
  "chart-3": "#666666", //   so the series are greys (#CCCCCC is the fixture's disabled line)
  "chart-4": "#333333", // derived
  "chart-5": "#000000", // derived
  sidebar: "#FFFFFF", // fallback: a white rail with black lines
  "sidebar-foreground": "#000000", // fallback
  "sidebar-primary": "#000000", // fallback
  "sidebar-primary-foreground": "#FFFFFF", // fallback
  "sidebar-accent": "#F0F0F0", // fallback: muted, RawBlock's hover fill, so the rail's accent and primary steps differ (decision 39, 2026-10-13; was #000000)
  "sidebar-accent-foreground": "#000000", // fallback: foreground on the muted fill (was #FFFFFF)
  "sidebar-border": "#000000", // fallback
  "sidebar-ring": "#000000", // fallback
  header: "#FFFFFF", // fallback
  "header-foreground": "#000000", // fallback
  "header-border": "#000000", // fallback
  "code-background": "#F0F0F0", // fallback (muted: the fixture sets mono text on surface-sunken in Inputs)
  "code-foreground": "#000000", // fallback
  "code-keyword": "#000000", // fallback: monochrome code, no decoration (rules 6, 9, 10)
  "code-string": "#000000", // fallback
  "code-comment": "#000000", // fallback
  "code-function": "#000000", // fallback
  "code-number": "#000000", // fallback
};

export const rawblock: Bundle = {
  name: "RawBlock",
  modes: {
    light: { roles: light, unset: false },
    // Undesigned: a copy of light (R2). Not exported unless --include-unset.
    dark: { roles: { ...light }, unset: true },
  },
  tokens: {
    radius: "0px", // fixture Border Radius: radius-none
    "bw-thin": "1px", // fixture Elevation: border-thin
    "bw-default": "3px", // fixture Elevation: border-thick
    "bw-heavy": "5px", // fixture Elevation: border-heavy
    shadow: "none", // fixture Elevation: shadow-none
    "shadow-sm": "none", // fixture: no shadows
    "shadow-md": "none", // fixture
    "shadow-lg": "none", // fixture
    "tracking-label": "1px", // table (fixture Chips: tracking 1px)
    "tracking-button": "2px", // fixture Buttons/Primary: 2px tracking
    "disabled-opacity": "1", // fixture rule 4: no opacity for disabled states
    "spacing-base": "8px", // fixture Spacing: base unit 8px
    density: "1", // derived
    "font-size-base": "16px", // fixture Typography: body 16px
    "type-ratio": "1.414", // derived: body 16 → h4 22 → h3 32 → h2 48 → h1 64 fits √2 (16·√2⁴ = 64)
    "font-heading": "'Archivo Black', sans-serif", // fixture: Headline Font (generic fallback added)
    "font-body": "'Work Sans', sans-serif", // fixture: Body Font
    "font-mono": "'Space Mono', monospace", // fixture: Mono Font
  },
  variants: {
    interaction: "invert",
    disabled: "muted-fill",
    focus: "border-grow",
    emphasis: "heavy-border",
    labelCase: "uppercase",
    labelFont: "heading",
    inputFont: "mono",
  },
  components: {
    // fixture Tooltips: none arrow, 260px max width, Space Mono; table: delay 0
    tooltip: { arrow: "none", delay: "0ms", closeDelay: "0ms", font: "mono", maxWidth: "260px" },
    radio: { radius: "9999px" }, // fixture Radio: circle, the one exception to 0px
    avatar: { radius: "0px" }, // fixture Border Radius: every element 0px
    blockquote: { ruleWidth: "bw-heavy", ruleColor: "foreground", italic: false, size: "body" }, // table (derived)
  },
  sidebar: { width: "256px", menu: "solid", menuAccent: "bold" }, // derived: bold = the active item inverts
  header: { height: "64px", sticky: false }, // derived: 64px is the fixture's sp-6
  icons: { library: "none" }, // fixture rule 9: no decorative icons (functional icons stay)
  // The fixture's disabled line colour, not a role (INTERACTION_TABLES muted-fill "Tokens" column).
  custom: { "disabled-border": "#CCCCCC" },
  rules: [
    "**Do** use thick borders (3-5px) as the primary visual organizer; they replace shadows entirely.",
    "**Don't** round any corners -- ever. Sharp edges are non-negotiable in this system.",
    "**Do** use full color inversions (black to white, white to black) for hover and active states.",
    "**Don't** use opacity for disabled states; use lighter border colors and grey fills instead.",
    "**Do** use Archivo Black at large sizes (48-64px) for maximum visual impact.",
    "**Don't** use the blue (#0000FF) for anything other than hyperlinks; it is reserved.",
    "**Do** embrace intentional spacing irregularity -- asymmetric layouts are encouraged.",
    "**Do** use uppercase + tracking for buttons and labels to amplify the raw aesthetic.",
    "**Don't** add decorative images, icons, or illustrations; content and typography do the work.",
    "**Don't** polish or refine; if something looks too \"designed,\" strip it back further.",
  ],
  prose: {
    Overview:
      "RawBlock is an unapologetic, anti-design system that strips interfaces down to their structural bones. Built for experimental portfolios and avant-garde art sites, it embraces thick borders, system-level aesthetics, and the raw power of black-on-white. There are no rounded corners, no shadows, no polish. Every element looks like it was assembled from HTML primitives -- because that is the point. This is brutalism as a design language.",
  },
};
