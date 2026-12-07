---
version: alpha
name: Foundry Chrome (Scoville)
description: The Foundry editor's own interface. VoiceBox structure fused with a seven-color palette. Never themed by the theme being edited.
colors:
  primary: "#000000"
  on-primary: "#e9d7b6"
  background: "#e9d7b6"
  foreground: "#000000"
  rail: "#4f1d2e"
  on-rail: "#e9d7b6"
  hover: "#ad1829"
  on-hover: "#e9d7b6"
  pressed: "#751e1f"
  on-pressed: "#e9d7b6"
  focus: "#751e1f"
  dirty: "#d0571f"
  on-dirty: "#000000"
  warning: "#e9a125"
  on-warning: "#000000"
  border: "#000000"
  backdrop-gray: "#808080"
  dark-background: "#000000"
  dark-panel: "#4f1d2e"
  dark-foreground: "#e9d7b6"
  dark-border: "#e9d7b6"
  dark-focus: "#d0571f"
typography:
  wordmark:
    fontFamily: Archivo Black
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0.02em
  panel-title:
    fontFamily: Archivo Black
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.2
  overline:
    fontFamily: Work Sans
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0.12em
  body-md:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0.06em
  code:
    fontFamily: Space Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: 0px
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  controls-width: 320px
  drawer-width: 480px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: 10px 20px
  button-primary-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.on-hover}"
  button-primary-active:
    backgroundColor: "{colors.pressed}"
    textColor: "{colors.on-pressed}"
  header-band:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.on-rail}"
    height: 56px
  warning-flag:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.on-warning}"
  dirty-flag:
    backgroundColor: "{colors.dirty}"
    textColor: "{colors.on-dirty}"
---

# Foundry Chrome (Scoville)

## Overview

The Foundry's own interface. It borrows VoiceBox's structure (flat, square, 2px borders, no shadows, one assertive red used as a hover cue) and swaps VoiceBox's black, white and signal red for a warm seven-color palette: plum, oxblood, crimson, burnt orange, saffron, black and bone. The chrome is a frame for judging other themes, so it stays out of the way of the preview: the saturated colors live on edges and interactive states only.

## Colors

- **Bone (#e9d7b6):** light-mode canvas.
- **Black (#000000):** text, 2px borders, primary buttons in light mode; canvas in dark mode.
- **Plum (#4f1d2e):** header band and side rail; dark-mode panels.
- **Crimson (#ad1829):** hover fill, always with bone text. The only red most people will see, and only under the pointer.
- **Oxblood (#751e1f):** pressed and selected states; light-mode focus ring.
- **Burnt orange (#d0571f):** unsaved-changes state; dark-mode focus ring. Black text only.
- **Saffron (#e9a125):** warnings and contrast-failure flags. Black text only. It is mustard, not amber.

Contrast (WCAG 2.2): black on bone 14.86:1, bone on plum 9.60:1, bone on crimson 5.06:1, bone on oxblood 7.57:1, black on orange 5.07:1, black on saffron 9.59:1, orange on black 5.07:1.

Forbidden pairings: black text on crimson (2.94:1), bone text on orange (2.9:1), orange or saffron as text, borders or rings on bone (2.9:1 and 1.5:1), crimson as text or borders on black (2.94:1).

## Typography

Archivo Black for the wordmark and panel titles. Work Sans for all UI text; labels and overlines are uppercase and tracked. Space Mono for code, token values and hex inputs.

## Layout

Three panes. Controls on the left (320px, scrolls independently). Live preview in the center (light and dark side by side; stacks below 1200px). Get Code drawer on the right (480px, collapsible, closed by default). Header band across the top. Status footer along the bottom.

The preview well sits on its own backdrop, switchable between bone, black and mid-gray (#808080). Crimson, oxblood, orange and saffron never touch the preview well's border.

## Elevation & Depth

Completely flat. Hierarchy comes from 2px black borders (bone in dark mode), the plum header band and type weight. No shadows anywhere, including menus and dialogs.

## Shapes

0px radius on every element. The only exception is radio buttons and avatar thumbnails, which are circles.

## Components

- **Buttons:** primary is black fill, bone text; hover crimson fill, bone text; pressed oxblood fill, bone text. Secondary is transparent with a 2px border; hover inverts. Labels uppercase, 0.06em tracking.
- **Focus:** double ring, 2px canvas color then 2px focus color (oxblood light, orange dark). Never removed.
- **Tier badges:** each control carries a small square badge naming its tier: TOKEN, VARIANT or RULE. Badges are outlined, never filled with an accent color.
- **Flags:** unsaved changes shows an orange flag with black text in the header; contrast failures show saffron flags with black text in the footer and beside the failing control.

## Do's and Don'ts

1. Do keep crimson for hover only; it is a cue, not decoration.
2. Don't put any saturated color directly against the preview well.
3. Do keep every border 2px.
4. Don't round corners or add shadows.
5. Don't let the edited theme's tokens leak into the chrome, or the chrome's into the preview.
