---
updated: 2026-12-04
read_by: every contributor changing UI, styling, interaction, motion, branding, or visual assets
status: Fictional brand, written as an import fixture; no product implements it
relations:
  companion: docs/FLOW.md
---

# Lantern Quay Ferries — DESIGN

> **Design authority.** Read this file before UI work. It records the harbour board's spring decisions on the ticket kiosk, the timetable boards and the phone pass. It replaces the older "blue wave" rules; where the two disagree, this file wins.
>
> **Decision status.** Directions marked **approved** below were accepted at the review. Exact palette values were supplied afterwards as fixed base specifications, sampled from the painted hull panels.
>
> Apply this document together with the shared styles and components. Existing CSS and screenshots are migration inputs, not authority for keeping superseded rules.

## 1. Brand essence

### Approved direction

**The last boat home, 1962.** A small harbour line that still runs on lamp signals and a paper timetable. Warm chalk, slate ink, a buoy-orange that can be read through rain, and brass that has been polished by hands, not by a machine.

Chalk surfaces, slate type, confident grotesque lettering and one loud signal colour connect every screen. Rope, kelp and rust are scenery: they give the harbour life without competing with the next departure.

The boats run late in fog. This is a fact of the service, **not a reason to hide the timetable or soften a delay notice**.

### Logo and mascot

- Approved direction: LANTERN QUAY set large, FERRIES on a smaller plate beneath, a single-line brass frame, a three-band pennant.
- The wordmark can appear without the lamp mark. Lamp and wordmark are independently usable brand elements.
- The lamp mark's specified colours are buoy orange `#D9532B` and warm chalk `#F2EBDD`, replacing bright red and white.
- A compact wordmark is still needed for small UI use. Use the approved artwork where readable; do not invent a replacement mark and present it as approved.

Reference concepts are visual targets, not exact pixel specifications.

## 2. Color

### Fixed harbour base specification

These values were sampled from the centre of the painted panels and supplied as stable base colours. Painted panels carry texture and weather; do not keep resampling them during implementation.

| Token | Color | Hex | Intended use |
|---|---|---|---|
| `--quay-chalk` | Warm chalk | `#F2EBDD` | Readable surfaces; text on dark surfaces |
| `--quay-rope` | Rope tan | `#C9A27A` | Brand bands and secondary emphasis |
| `--quay-buoy` | Buoy orange | `#D9532B` | Primary action surface; brand accents |
| `--quay-rust` | Hull rust | `#7A2E1E` | Lamp mark; pier accents |
| `--quay-kelp` | Kelp green | `#2F5D50` | Secondary dark surfaces; decorative bands |
| `--quay-slate` | Wet slate | `#1F2A33` | Primary ink and dark surfaces |
| `--quay-brass` | Worn brass | `#9A7B3F` | Decorative borders and plate edges |

```css
:root {
  --quay-chalk: #f2ebdd;
  --quay-rope: #c9a27a;
  --quay-buoy: #d9532b;
  --quay-rust: #7a2e1e;
  --quay-kelp: #2f5d50;
  --quay-slate: #1f2a33;
  --quay-brass: #9a7b3f;
}
```

The seven above are the whole palette; `kiosk/quay.css` declares exactly these. Every other colour name in the stylesheet is an alias of one of them, never a new hex.

**Semantic assignments (proposed, applied as aliases):**

```css
:root {
  --surface: var(--quay-chalk);
  --surface-dark: var(--quay-slate);
  --text: var(--quay-slate);
  --text-inverse: var(--quay-chalk);
  --action: var(--quay-buoy);
  --action-text: var(--quay-slate);
  --selected: var(--quay-slate);
  --selected-text: var(--quay-chalk);
  --trim: var(--quay-brass);
  /* older names kept as aliases so every screen moves together */
  --quay-paper: var(--quay-chalk);      --quay-board: var(--quay-chalk);
  --quay-plate: var(--quay-brass);      --quay-ink: var(--quay-slate);
  --quay-red: var(--quay-rust);         --quay-signal: var(--quay-buoy);
  --quay-teal: var(--quay-kelp);        --quay-sign-red: var(--quay-rust);
  --quay-sky: var(--quay-chalk);        --quay-paving: var(--quay-chalk);
  --quay-surround: var(--quay-slate);
}
```

### Shared and pier colors

The agreed direction is a shared foundation with pier accents. Keep chalk, slate and brass recognisable on every screen. Each pier may introduce two or three documented accents without changing control behaviour.

Rust and rope for the North Pier and kelp for the Island Pier are suggested applications, not finalised additional palettes. Define and review each pier palette before use.

### Proposed color rules

- Use semantic tokens in components; keep raw palette literals in the token definitions.
- Primary actions: buoy orange with slate text. Selected cards: slate with chalk text. Chalk on orange is not the default text pairing.
- Brass is decorative; do not rely on a thin brass line as the only focus or selected indicator.
- Communicate success, warning, failure and selection with words and icons as well as colour. Rust is scenery, not an error state.
- Validate real text and background pairs, including hover states: at least 4.5:1 for ordinary text, 3:1 for large text, and 3:1 for control boundaries and focus indicators.

## 3. Typography

### Approved direction

Bold, readable timetable lettering. Keep font roles the same on every pier. Hand-painted lettering belongs to signs in the scenery, not to the interface.

### Proposed first implementation

| Role | Proposed family | Treatment |
|---|---|---|
| Display titles | Archivo Narrow, weight 700–800 | Brief headings; uppercase allowed |
| Body, controls, instructions | Archivo, weight 400–700 | Sentence case; generous readable spacing |
| Times, platform codes, fares | Archivo, weight 700 | Tabular numerals; codes visually distinct |
| Chalkboard notes | Kalam Bold, optional | Short decorative notes only |

These are working font choices, not a claim that every weight is installed. Check the font files and licences before shipping.

| Scale | Proposed sizes | Line height |
|---|---|---|
| Phone body/help | 18 px / minimum 16 px secondary text | 1.4–1.5 |
| Phone controls | 18–20 px, semibold/bold | 1.2–1.3 |
| Phone headings | 28–36 px | 1.1–1.2 |
| Board body at 1920×1080 reference | 32 px | 1.3–1.4 |
| Board control labels | 36–40 px | 1.15–1.25 |
| Board primary headings | 56–72 px | 1.05–1.15 |
| Board departure time | 88–112 px | 1.1 |

Board values are composition targets, to be checked at the real viewing distance. Phone values are CSS pixels.

## 4. Spacing & layout

### Proposed shared tokens

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --radius-control: 10px;
  --radius-panel: 16px;
  --border-thin: 1px;
  --border-control: 2px;
  --focus-width: 3px;
}
```

### Board

Design to a 1920×1080 reference and keep essential text inside a safe area. One board shows one pier.

### Phone

Use a responsive document layout, not a scaled poster. Start at 320 CSS px wide, allow vertical scrolling and respect safe-area insets.

Use at least 48×48 CSS px touch targets with about 8 px between them. Keep the next departure and the primary action easy to reach.

### Shared

Provide clear regions for identity, status, main content, primary action and secondary navigation.

## 5. Components

### Approved shared journey

| Moment | Board | Phone / behavior |
|---|---|---|
| Arrive | Next three departures per pier | Open the pass from a code or a link; neither requires both |
| Choose a crossing | Highlighted row shows stops and fare | Highlight previews; selection opens the crossing |
| Buy | Fare, passengers, Pay | A pending state while the payment is confirmed |
| Board | Gate opens when the lamp is green | Clear "Boarding now", "Wait on the pier" or "Gate closed" |
| Delay | The new time replaces the old one, with the reason | A notice that stays until it is read |
| Missed boat | No penalty | The pass moves to the next crossing with a free seat |

A pass is an entry route, not a seat number. Server state remains the authority for departures.

### Proposed reusable component contract

| Component | Required behavior/states |
|---|---|
| Button | Default, hover, visible keyboard focus, pressed, disabled with reason, pending |
| Crossing card | Available, highlighted, selected, closed; availability stated in text |
| Text/code input | Persistent label, hint, focused, invalid, submitting; input kept on errors |
| Status panel | Boarding, waiting, delayed, cancelled; says what happens next |
| Dialog | Label, focus containment, cancel/back, focus restoration |
| Toast/announcement | Non-blocking acknowledgement; important errors stay until addressed |

Keyboard navigation needs a logical order, Enter activation, Escape behaviour and visible focus. Pointer hover cannot be required.

## 6. Motion

### Approved direction

Light moves; type does not. Lamps pulse, pennants lift, the timetable rows turn over like a split-flap board.

### Proposed implementation defaults

- Control feedback: approximately 120–180 ms, ease-out.
- Row changes on the board: 300–400 ms, one row at a time.
- Respect reduced-motion settings: replace movement with a plain change of state.

## 7. Voice & copy

Plain, local and brief. Say the time first, then the pier, then anything else. "The 18:40 is running twelve minutes late" is better than "We apologise for any inconvenience".

## 8. Iconography & imagery

Line icons at one weight, drawn on a 24 px grid. Photographs are of the harbour as it is: wet boards, rope, weather. No stock smiles.

## 9. Anti-patterns

- A thin brass line as the only sign of focus.
- Rust red used to mean "error".
- A delay notice that disappears by itself.
- A phone screen made by shrinking the board.
- New hex values added outside the seven base colours.

## Changelog

- 2026-12-04 — Written as an import fixture in the shape of an older project template. The brand is invented.
