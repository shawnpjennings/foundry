// Tremor focusInput [v0.0.2] — Foundry patch (foundry-eh9): the focus ring and border read the focus role (`ring`)
// instead of Tailwind's blue-200 / blue-500 / blue-700. A field that takes the catalog's `input` family (Tremor's
// Input, Textarea, SelectNative, Select and DatePicker triggers) draws the theme's own focus cells instead
// (lib/interaction-css.ts, unlayered, so they win); this is what the parts without a family show.

export const focusInput = [
  // base
  "focus:ring-2",
  // ring color
  "focus:ring-ring/30",
  // border color
  "focus:border-ring",
]
