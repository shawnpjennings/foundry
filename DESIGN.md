---
version: alpha
name: Foundry Chrome (Chalk)
description: The Foundry editor's own interface. Chalk in dark, RawBlock in light; black and white only, with orange and saffron kept as signals. Never themed by the theme being edited.
colors:
  primary: "#000000"
  on-primary: "#ffffff"
  background: "#ffffff"
  foreground: "#000000"
  field: "#f0f0f0"
  border: "#000000"
  rail: "#000000"
  on-rail: "#ffffff"
  focus: "#000000"
  dirty: "#d0571f"
  on-dirty: "#000000"
  warning: "#e9a125"
  on-warning: "#000000"
  backdrop-gray: "#808080"
  dark-background: "#000000"
  dark-panel: "#000000"
  dark-foreground: "#ffffff"
  dark-border: "#ffffff"
  line-soft: "#d4d4d4"
  dark-line-soft: "#3a3a3a"
  dark-muted: "#b0b0b0"
  dark-focus: "#ffffff"
  code: "#000000"
  on-code: "#ffffff"
  on-code-muted: "#b0b0b0"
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
    letterSpacing: 0.02em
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
  rail-width: 72px
  footer-height: 36px
  control-height: 32px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: 10px 20px
  button-primary-hover:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  button-primary-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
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
  code-block:
    backgroundColor: "{colors.code}"
    textColor: "{colors.on-code}"
    typography: "{typography.code}"
  code-line-number:
    textColor: "{colors.on-code-muted}"
---

# Foundry Chrome (Chalk)

## Overview

The Foundry's own interface. It is a frame for judging other themes, so the frame itself has no hue. Dark mode is the **Chalk** skin: pure black, and white as the only accent. Light mode is **RawBlock**: white, black ink, a black header band. Lines come in two weights, as in VoiceBox and Chalk: a soft 1px hairline for structure, and a strong 2px line only on things you can act on. Selection and hover are shown by inversion, never by a colour. Two signal colours stay: burnt orange for unsaved changes and saffron for warnings. They appear only as small flags. An earlier plum palette was dropped: a plum frame tinted everything the editor was meant to judge.

## Colors

- **White (#ffffff):** light-mode canvas and panels; dark-mode text, strong lines, focus ring, and selected fills.
- **Black (#000000):** light-mode text, strong lines, header band, side rail, primary buttons, focus ring; dark-mode canvas and panels.
- **Field (#f0f0f0):** light-mode input fill (RawBlock's sunken surface).
- **Soft line (#d4d4d4 light, #3a3a3a dark):** 1px structure hairlines only: pane edges, section dividers, rows, cards, the footer's separators. Never text.
- **Muted (#b0b0b0):** secondary text such as token names, in dark mode (in light, secondary text is black), and the line numbers on the code block in both modes.
- **Code block:** the Get Code view is black with white text and muted line numbers in both modes.
- **Burnt orange (#d0571f):** unsaved-changes flag. Black text only.
- **Saffron (#e9a125):** warnings and contrast-failure flags. Black text only. It is mustard, not amber.
- **Backdrop gray (#808080):** the default backdrop behind the preview.

Contrast (WCAG 2.2): black on white 21:1, black on field 18.43:1, black on orange 5.07:1, black on saffron 9.59:1, muted on black 9.68:1. Soft lines are 1.48:1 on white and 1.85:1 on black: hairlines for structure only, never text and never the only mark of a control.

Forbidden pairings: white text on orange (4.15:1), orange or saffron as text or lines on white (4.15:1 and 2.19:1), soft lines as text.

## Typography

Archivo Black for the wordmark and panel titles, both uppercase with 0.02em tracking. Work Sans for all UI text; labels and overlines are uppercase and tracked. Space Mono for code, token values and hex inputs. These are the fonts RawBlock uses too. The chrome self-hosts them through Fontsource (Archivo Black 400, Work Sans 400 and 700, Space Mono 400 and 700), so it never waits on a cross-origin request.

## Layout

Three panes. Controls on the left (320px, scrolls independently). Live preview in the center (light and dark side by side; stacks below 1200px). Get Code drawer on the right (480px, collapsible, closed by default). A header band across the top (56px) and a side rail on the left (72px), both black. A status footer along the bottom (36px).

- **Header band:** the F mark and FOUNDRY wordmark, the bundle switcher (the bundle's name and where it lives: Preset, File or Library; its menu lists the bundles, then this bundle's actions by name), the bundle's own actions as quiet icon buttons (rename, revert to saved, export bundle JSON, delete), the unsaved flag, then Import, Save (the primary button) and Get Code, and the chrome toggle, which names the current mode. Below 1200px the band tightens and the wordmark keeps only its F mark.
- **Side rail:** each control section as an icon over its visible label (Color, Type, Shape, Space, Elevation, Behavior, Icons, Sidebar, Header, Custom), and Rules at the bottom.
- **Controls:** the editing mode (Light · Dark · Both) and a Find field at the top, then the collapsible sections.
- **Preview well:** a bar with the PREVIEW title and the bundle's name, the view switch (Kitchen sink · Registries) and the backdrop switch; under it a "Go to" row of links to the preview's sections; then the stage holding the two panes.
- **Drawer column:** Get Code, or in its place the Import, Contrast or Rules panel, one at a time. It slides in from the right (200ms) when it opens from closed, and not at all under reduced motion; below 1200px it lies over the well's right side instead of taking a column. Escape closes it.
- **Footer:** the bundle, the editing mode, a status line, the contrast summary (a saffron flag naming the failing pairs, which opens the Contrast panel) and the bundle's source.
- **Keyboard:** the first two tab stops are skip links (Skip to preview, Skip to controls), hidden until focused.

The preview well sits on its own backdrop, switchable between white, black and mid-gray (#808080); gray is the default. Orange and saffron never touch the preview well's border. The backdrop and the chrome's light/dark choice (light by default) persist in local storage.

## Elevation & Depth

Completely flat. Hierarchy comes from line weight (soft 1px hairlines for structure, strong 2px lines for controls), the black header band and type weight. No shadows anywhere, including menus and dialogs. A dialog is a panel with a strong line; its scrim (black at 55%) is the only tint.

## Shapes

0px radius on every element. The only exception is radio buttons and avatar thumbnails, which are circles; the chrome as built has neither, so nothing in it is round today.

## Components

- **Buttons:**
  - Primary is a black fill with white text (in dark: a white fill with black text).
  - Hover inverts it: white fill, black text (in dark: black fill, white text).
  - Pressed is the rest colours with a 4px border.
  - Secondary is transparent with a 2px line, and hover inverts it. Labels are uppercase, 0.06em tracking.
  - Quiet buttons (the header's icon actions, close buttons) have no line at rest; pressed shows the 4px line.
  - Disabled is dimmed to 35% opacity and answers neither hover nor press.
- **Segmented choices and tabs** (enum controls, the editing mode, the view and backdrop switches, the Get Code tabs): strong lines around and between the options; the chosen one is inverted.
- **Selected:** an inverted fill (black with white text in light, white with black text in dark), keeping its 2px line. On the black header and rail the inversion is local: the selected rail item is a white fill with a black icon and label, in both modes.
- **Focus:** a double ring, 2px canvas colour then 2px focus colour (black in light, white in dark). Never removed. A pane a skip link moved focus to (the preview, the controls) shows a 2px focus line just inside its edge instead.
- **Tier badges:** each control carries a small square badge naming its tier: TOKEN, VARIANT or RULE. Badges are outlined with the soft 1px hairline, never filled.
- **Flags:** unsaved changes shows an orange flag with black text in the header. Contrast failures show saffron flags with black text, in the footer and beside the failing control; a contrast flag beside a control is a button that opens the Contrast panel and underlines its label on hover. Each flag has a 2px black edge.

## Do's and Don'ts

1. Do show state by inversion, never by a new colour.
2. Don't add a hue to the chrome. Orange and saffron are the only colours, and they are flags only.
3. Do keep structure on soft 1px hairlines and put strong 2px lines only on controls (buttons, inputs, selected items, focus), the header's bottom edge and the rail's right edge (both drawn in the mode's border colour: they show only in dark); 4px only for pressed.
4. Don't round corners or add shadows.
5. Don't let the edited theme's tokens leak into the chrome, or the chrome's into the preview.

## Agent Prompt Guide

You are styling the Foundry editor's own interface, not a theme it edits.
- **Colours.** Every colour is a `--fc-*` variable declared on `.foundry-chrome` (`packages/editor/src/chrome/chrome.css`): the palette (`--fc-black`, `--fc-white`, `--fc-sunken`, `--fc-mist`, `--fc-charcoal`, `--fc-silver`, `--fc-orange`, `--fc-saffron`, `--fc-gray`) is the file's only literal colours, and the roles (`--fc-background`, `--fc-primary`, `--fc-line-soft` …) read it; `[data-chrome="dark"]` and `[data-backdrop]` re-point the roles. Nothing inside `[data-foundry-theme]` (the preview) may inherit from it, and nothing here may read a preview token.
- **State.** Shown by black/white inversion. Dirty is an orange flag and warnings are saffron flags; there are no other colours.
- **Shape.** No radius. No shadows, except focus rings.
- **Type.** Wordmark and panel titles in Archivo Black, labels and body in Work Sans, code in Space Mono.
- **Verify** in a browser at 1440px, in light and in dark, against this file's Components and Do's and Don'ts.
