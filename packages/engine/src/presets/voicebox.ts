// VoiceBox preset — fixtures/design-md/voicebox.DESIGN.md held as data (R3). Faithful, not corrected:
// the contrast failures of the source stay (PRD contrast oracle); flagging them is E5's job.
//
// Provenance labels as in rawblock.ts: "fixture" (section named), "table" (the interaction tables),
// "fallback" (the schema's role fallback), "derived" (chosen here, reported).
// The fixture's Brand Palette "Secondary #EF4444 — accent, emphasis, editorial highlights" is the
// Google-spec *palette* sense of secondary; in this schema that role is `highlight` (one-shot plan § 3:
// "editorial accent (VoiceBox red)"). shadcn's `secondary` is a low-emphasis surface.
import type { Bundle } from "../schema.ts";

const light: Record<string, string> = {
  background: "#FAFAFA", // fixture Surface Palette: Background
  card: "#F5F5F5", // fixture Surface Palette: Surface ("Card backgrounds, aside blocks")
  popover: "#E5E5E5", // fixture Surface Palette: Surface Raised
  muted: "#F5F5F5", // fallback (card)
  accent: "#E5E5E5", // fixture Surface Palette: Surface Raised ("Hover backgrounds")
  secondary: "#F5F5F5", // fallback (muted); the fixture's secondary button is transparent
  foreground: "#0A0A0A", // fixture Content Palette: Text Primary
  "card-foreground": "#0A0A0A", // fallback
  "popover-foreground": "#0A0A0A", // fallback
  "muted-foreground": "#525252", // fixture Content Palette: Text Secondary
  dim: "#A3A3A3", // fixture Content Palette: Text Tertiary ("Placeholders, disabled text")
  "accent-foreground": "#0A0A0A", // fallback
  "secondary-foreground": "#0A0A0A", // fallback
  primary: "#0A0A0A", // fixture Brand Palette: Primary
  "primary-foreground": "#FAFAFA", // fixture Buttons/Primary: text
  highlight: "#EF4444", // fixture Brand Palette: Secondary (red accent)
  link: "#0A0A0A", // fallback (primary); rule 2 keeps red to one element per viewport
  border: "#E5E5E5", // fixture Border Palette: Border Subtle
  "border-strong": "#0A0A0A", // fixture Border Palette: Border Strong
  input: "#D4D4D4", // fixture Border Palette: Border Medium (Inputs: 2px solid #D4D4D4)
  ring: "#0A0A0A", // fixture Shadows: Focus Ring, stark black
  destructive: "#EF4444", // fixture Semantic Colors: Error
  "destructive-foreground": "#FAFAFA", // fixture Buttons/Destructive: text
  "destructive-muted": "#FEF2F2", // fixture Status Chip/Error: background
  success: "#16A34A", // fixture Semantic Colors: Success
  "success-foreground": "#0A0A0A", // derived: higher-contrast of Canvas/Text (6.01; #FAFAFA would be 3.16)
  "success-muted": "#F0FDF4", // fixture Status Chip/Success: background
  warning: "#CA8A04", // fixture Semantic Colors: Warning
  "warning-foreground": "#0A0A0A", // derived: higher-contrast of Canvas/Text (6.74; #FAFAFA would be 2.81)
  "warning-muted": "#FEFCE8", // fixture Status Chip/Warning: background
  info: "#0A0A0A", // fixture Semantic Colors: Info
  "info-foreground": "#FAFAFA", // fallback (background)
  "info-muted": "#FAFAFA", // fallback (background)
  "chart-1": "#D4D4D4", // derived: the fixture's greys, light→dark like shadcn's stock charts;
  "chart-2": "#A3A3A3", //   rule 2 keeps red to one element per viewport
  "chart-3": "#525252", // derived
  "chart-4": "#262626", // derived (#262626 is the fixture's secondary-active fill)
  "chart-5": "#0A0A0A", // derived
  sidebar: "#FAFAFA", // fallback
  "sidebar-foreground": "#0A0A0A", // fallback
  "sidebar-primary": "#0A0A0A", // fallback
  "sidebar-primary-foreground": "#FAFAFA", // fallback
  "sidebar-accent": "#E5E5E5", // fallback (accent)
  "sidebar-accent-foreground": "#0A0A0A", // fallback
  "sidebar-border": "#E5E5E5", // fallback
  "sidebar-ring": "#0A0A0A", // fallback
  header: "#FAFAFA", // fallback
  "header-foreground": "#0A0A0A", // fallback
  "header-border": "#E5E5E5", // fallback
  "code-background": "#F5F5F5", // fallback (muted; the fixture's aside-block surface)
  "code-foreground": "#0A0A0A", // fallback
  "code-keyword": "#0A0A0A", // fallback
  "code-string": "#525252", // derived: Text Secondary (7.17)
  "code-comment": "#525252", // fallback (muted-foreground)
  "code-function": "#0A0A0A", // fallback
  "code-number": "#525252", // derived: Text Secondary
};

export const voicebox: Bundle = {
  name: "VoiceBox",
  modes: {
    light: { roles: light, unset: false },
    // Undesigned: a copy of light (R2). Not exported unless --include-unset.
    dark: { roles: { ...light }, unset: true },
  },
  tokens: {
    radius: "0px", // fixture Border Radius: None, all elements
    "bw-thin": "1px", // fixture Lists: 1px divider
    "bw-default": "2px", // fixture: 2px solid on every interactive element (rule 3)
    "bw-heavy": "4px", // derived: the fixture's heaviest border (elevated card top)
    shadow: "none", // fixture Shadows: completely flat
    "shadow-sm": "none", // fixture Shadows: Subtle
    "shadow-md": "none", // fixture Shadows: Medium
    "shadow-lg": "none", // fixture Shadows: Large
    "tracking-label": "0.06em", // fixture Inputs/Label: letter-spacing 0.06em
    "tracking-button": "0.06em", // fixture Buttons: letter spacing 0.06em
    "disabled-opacity": "0.35", // fixture Buttons/Disabled: opacity 0.35
    "spacing-base": "8px", // fixture Spacing: base unit 8px
    density: "1", // derived
    "font-size-base": "16px", // fixture Type Scale: Body 16px
    "type-ratio": "1.25", // derived: Body 16 → Body Large 20 → Subhead 24 → Headline 38 ≈ 16·1.25⁴ (39)
    "font-heading": "Archivo Black, Impact, 'Arial Black', sans-serif", // fixture Font Stack: Display/Headings
    "font-body": "Work Sans, -apple-system, 'Segoe UI', Helvetica, sans-serif", // fixture Font Stack: UI/Body
    "font-mono": "Space Mono, 'Courier New', Consolas, monospace", // fixture Font Stack: Mono/Code
  },
  variants: {
    interaction: "accent",
    disabled: "opacity",
    focus: "double-ring",
    emphasis: "accent-top",
    labelCase: "uppercase",
    labelFont: "body",
    inputFont: "body",
  },
  components: {
    // fixture Tooltips: arrow 6px, delay 250ms enter / 0ms leave, Work Sans, max width 220px
    tooltip: { arrow: "6px", delay: "250ms", closeDelay: "0ms", font: "body", maxWidth: "220px" },
    radio: { radius: "9999px" }, // fixture Radio Buttons: radius 9999px
    avatar: { radius: "9999px" }, // fixture Border Radius: Full, author avatar thumbnails
    blockquote: { ruleWidth: "4px", ruleColor: "highlight", italic: true, size: "lg" }, // fixture rule 5
  },
  sidebar: { width: "256px", menu: "solid", menuAccent: "subtle" }, // derived: subtle = list-style hover/active fills
  header: { height: "64px", sticky: false }, // derived: 64px is on the fixture's scale
  icons: { library: "lucide" }, // derived: the fixture uses icons (list leading element) but names no set
  custom: {},
  rules: [
    "**Do** make headlines massive and unapologetic — Archivo Black at 38px+ demands attention.",
    "**Don't** use red (`#EF4444`) for more than one element per viewport — it is a scalpel, not a paintbrush.",
    "**Do** use thick 2px borders for interactive elements to maintain the editorial weight.",
    "**Don't** introduce rounded corners or soft shadows — VoiceBox is angular and assertive.",
    "**Do** use pull quotes styled with a left `4px solid #EF4444` border and Body Large italic.",
    "**Don't** use more than three type sizes on a single page — headline, body, caption is the standard.",
    "**Do** set overline category labels in uppercase Work Sans to establish section identity.",
    "**Do** maintain stark black-on-white contrast — the palette is intentionally limited.",
    "**Don't** add decorative imagery, gradients, or background textures that dilute the typographic focus.",
    "**Do** use the red accent on hover states for primary buttons to create a visceral interaction cue.",
  ],
  prose: {
    Overview:
      "VoiceBox is a high-contrast editorial design system for opinion blogs and cultural commentary sites. It channels the energy of print magazines — massive headlines, stark black-and-white foundations, and a single aggressive red accent that punctuates like an exclamation mark. The density is intentionally mixed: bold, oversized headers create dramatic entries while compact body text maintains readability for long-form argument. Every element is flat and sharp, with borders doing all the structural work.",
  },
};
