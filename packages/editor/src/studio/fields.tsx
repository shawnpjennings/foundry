// One control each (U2, foundry-1i8; U8, foundry-m1m; CONTRACT § Controls): colour (swatch picker,
// hex and oklch fields kept in agreement), scalar (text field, and the radius slider), font (family name,
// Google Fonts), enum (one button per value) and the custom-token row. Every control carries its tier
// badge and `foundry-reset-<key>`.
//
// Typing (foundry-4ot): a complete valid value applies as it is typed, so the preview, the other field of a colour,
// the swatch and the dirty flag follow the keystroke. "Complete" depends on the field: a 6- or 8-digit hex, an
// `oklch(…)` with its closing bracket, a length or a number. A value that is valid but may still be growing (`#123`
// on its way to `#123456`, bare `L C H`, a font family Google Fonts serves) applies when the typing pauses
// (SETTLE_MS). A value that is not one yet applies nothing; if the typing stops there it is marked `foundry-invalid`.
// Enter or leaving the field applies whatever is valid at once (a font family Google Fonts does not list applies only
// then, and gets its request). Escape drops the typing and puts back the value the field had before it.
//
// Keyboard (foundry-clx): a control row is one tab stop, its main field. Inside it the arrow keys move: Down from a
// hex field to its oklch field and Up back; Up and Down on a length or a number step it (Shift: ten steps), so the
// radius slider needs no stop of its own; a choice row (Segmented) is one stop with the arrow keys between its
// options. The swatch picker is for the pointer (the hex field holds the same value). Reset is a stop only while the
// control differs from the bundle as opened: there is something to put back.
import { memo, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { fontFamilies } from "@foundry/engine";
import { ChromeButton, Flag, Segmented, TierBadge, type Tier } from "../chrome/parts";
import { describeColor, parseHexInput, parseOklchInput, withPickerRgb } from "./color";
import { fontStackFrom, type Parsed } from "./controls";
import { knownFamily } from "./google-fonts";

export interface FieldActions {
  set: (key: string, value: string) => void;
  reset: (key: string) => void;
}

/** How long typing must pause before a value that may still be growing applies, or an unfinished one is marked. */
export const SETTLE_MS = 450;

/**
 * What a field's text is worth. `when`: "now" — complete, apply on this keystroke; "pause" — valid but may still grow,
 * apply when the typing pauses; "commit" — valid, applied only on Enter or leaving the field.
 */
export type Reading = { ok: true; value: string; when: "now" | "pause" | "commit"; clamped?: boolean } | { ok: false; reason: string };
type Valid = Extract<Reading, { ok: true }>;

/** The text being typed, the value it produced (it is stale once the value moves for another reason) and the value before it. */
interface Typing {
  text: string;
  over: string;
  origin: string;
}

/**
 * A text field that applies as it is typed (foundry-4ot). `apply` writes a valid reading and returns the value the
 * control then holds; `restore` puts back the value from before the typing (Escape).
 */
export function useTyping(value: string, read: (text: string) => Reading, apply: (r: Valid, text: string) => string, restore: (origin: string) => void) {
  const [typing, setTyping] = useState<Typing | null>(null);
  const [invalid, setInvalid] = useState<{ over: string; why: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef({ value, read, apply });
  latest.current = { value, read, apply };
  useEffect(() => () => clearTimeout(timer.current), []);
  const live = typing && typing.over === value ? typing : null;

  const take = (text: string, origin: string, r: Valid) => {
    const held = latest.current.apply(r, text);
    setTyping({ text, over: held, origin });
    setInvalid(null);
  };
  const change = (text: string) => {
    clearTimeout(timer.current);
    const origin = live ? live.origin : value;
    const r = read(text);
    if (r.ok && r.when === "now") return take(text, origin, r);
    setTyping({ text, over: value, origin });
    if (r.ok) setInvalid(null);
    if (r.ok && r.when === "commit") return;
    const at = value;
    timer.current = setTimeout(() => {
      const cur = latest.current;
      if (cur.value !== at) return; // the value moved for another reason (reset, another field): the typing is stale
      const again = cur.read(text);
      if (again.ok) take(text, origin, again);
      else setInvalid({ over: at, why: again.reason });
    }, SETTLE_MS);
  };
  const commit = () => {
    clearTimeout(timer.current);
    if (!live) return;
    const r = read(live.text);
    if (!r.ok) {
      setInvalid({ over: value, why: r.reason });
      return;
    }
    apply(r, live.text);
    setTyping(null);
    setInvalid(null);
  };
  const abandon = () => {
    clearTimeout(timer.current);
    if (!live) return false;
    if (live.origin !== value) restore(live.origin);
    setTyping(null);
    setInvalid(null);
    return true;
  };
  const clear = () => {
    clearTimeout(timer.current);
    setTyping(null);
    setInvalid(null);
  };
  return {
    text: (shown: string) => (live ? live.text : shown),
    change,
    commit,
    abandon,
    clear,
    invalid: invalid && invalid.over === value ? invalid : null,
  };
}

type TypingApi = ReturnType<typeof useTyping>;

/** Enter applies, Escape drops the typing (and keeps Escape from closing anything else); `more` sees the key first. */
const keys = (t: TypingApi, more?: (e: KeyboardEvent<HTMLInputElement>) => boolean) => (e: KeyboardEvent<HTMLInputElement>) => {
  if (more?.(e)) {
    e.preventDefault();
    return;
  }
  if (e.key === "Enter") {
    e.preventDefault();
    t.commit();
  } else if (e.key === "Escape" && t.abandon()) {
    e.preventDefault();
    e.stopPropagation();
  }
};

function Head({ label, keyName, tier, flags, htmlFor }: { label: string; keyName: string; tier: Tier; flags?: ReactNode; htmlFor?: string }) {
  const Tag = htmlFor ? "label" : "span";
  // Label and key on the left, flags and the tier badge on the right. When they do not fit on one line the flags
  // and badge move to their own line, right-aligned; the key moves under the label before anything overlaps (foundry-f0a).
  return (
    <div className="fc-control__head">
      <Tag className="fc-control__label" {...(htmlFor ? { htmlFor } : {})}>
        <span className="fc-overline fc-control__name">{label}</span>
        <span className="fc-control__key">{keyName}</span>
      </Tag>
      <span className="fc-control__meta">
        {flags}
        <TierBadge tier={tier} />
      </span>
    </div>
  );
}

function Reset({ keyName, label, edited, onReset }: { keyName: string; label: string; edited?: boolean; onReset: (key: string) => void }) {
  return (
    <ChromeButton
      size="icon"
      quiet
      icon="reset"
      aria-label={`Reset ${label} to the bundle's value`}
      title={edited ? "Reset to the bundle's value" : "Reset to the bundle's value (nothing to reset)"}
      testId={`foundry-reset-${keyName}`}
      // A tab stop only while there is something to put back (foundry-clx: one stop per row at rest).
      tabIndex={edited ? undefined : -1}
      onClick={() => onReset(keyName)}
    />
  );
}

function Invalid({ why }: { why: string }) {
  return (
    <Flag tone="warning" small testId="foundry-invalid">
      <span title={why}>Invalid</span>
    </Flag>
  );
}

/** Visually hidden help for a field (what applies when, which keys move). */
function Help({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={id} className="fc-visually-hidden">
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------------

export interface ColorFieldProps extends FieldActions {
  keyName: string;
  label: string;
  value: string;
  tier?: Tier;
  /** The control differs from the bundle as opened (reset has something to put back). */
  edited?: boolean;
  onDelete?: (key: string) => void;
  /** The contrast flag (U6), when a pair with this colour as its foreground fails. */
  contrast?: ReactNode;
}

const hexDigits = (text: string) => text.trim().replace(/^#/, "").length;

/** Swatch (the native picker), hex and oklch: three views of one value (U2 AC 10). */
export const ColorField = memo(function ColorField({ keyName, label, value, tier = "token", edited, set, reset, onDelete, contrast }: ColorFieldProps) {
  const shown = describeColor(value);
  const [clampedTo, setClampedTo] = useState<string | null>(null);
  const hexId = `foundry-hex-${keyName}`;
  const okId = `foundry-oklch-${keyName}`;
  const helpId = useId();
  const okRef = useRef<HTMLInputElement>(null);
  const hexRef = useRef<HTMLInputElement>(null);

  /** Write a colour unless it is the one shown already; the value the control then holds. */
  const write = (next: string) => {
    if (next === value || describeColor(next)?.hex === shown?.hex) return value;
    set(keyName, next);
    return next;
  };
  const restore = (origin: string) => set(keyName, origin);
  const hex = useTyping(
    value,
    (text) => {
      const next = parseHexInput(text);
      if (!next) return { ok: false, reason: `"${text.trim()}" is not a hex colour: use 3, 4, 6 or 8 digits.` };
      const n = hexDigits(text);
      return { ok: true, value: next, when: n === 6 || n === 8 ? "now" : "pause" };
    },
    (r) => {
      setClampedTo(null);
      return write(r.value);
    },
    restore,
  );
  const ok = useTyping(
    value,
    (text) => {
      const next = parseOklchInput(text);
      if (!next) return { ok: false, reason: `"${text.trim()}" is not an oklch colour: oklch(L C H), L 0–1.` };
      return { ok: true, value: next.value, clamped: next.clamped, when: /\)\s*$/.test(text) ? "now" : "pause" };
    },
    (r) => {
      setClampedTo(r.clamped ? r.value : null);
      if (!r.clamped) return write(r.value);
      if (r.value === value) return value;
      set(keyName, r.value);
      return r.value;
    },
    restore,
  );
  const flagged = hex.invalid ?? ok.invalid;

  return (
    <div className="fc-control fc-control--color" data-testid={`foundry-control-${keyName}`}>
      <Head
        label={label}
        keyName={keyName}
        tier={tier}
        htmlFor={hexId}
        flags={
          <>
            {contrast}
            {flagged && <Invalid why={flagged.why} />}
            {clampedTo === value && (
              <Flag tone="warning" small testId="foundry-clamped">
                <span title="Out of the sRGB gamut: chroma reduced until it fits.">Clamped</span>
              </Flag>
            )}
          </>
        }
      />
      <div className="fc-control__body">
        <span className="fc-swatch" style={{ "--fc-swatch-fill": value || "transparent" } as CSSProperties}>
          <span className="fc-swatch__fill" />
          <input
            type="color"
            className="fc-picker"
            data-testid={`foundry-picker-${keyName}`}
            aria-label={`${label}: pick a colour`}
            // The pointer's way in: the hex field beside it holds the same value and is the row's tab stop.
            tabIndex={-1}
            value={shown?.picker ?? "#000000"}
            onChange={(e) => {
              const next = withPickerRgb(value, e.target.value);
              if (next) {
                hex.clear();
                ok.clear();
                setClampedTo(null);
                if (next !== value) set(keyName, next);
              }
            }}
          />
        </span>
        <input
          id={hexId}
          ref={hexRef}
          className="fc-input fc-input--hex"
          data-testid={hexId}
          value={hex.text(shown?.hex ?? value)}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={hex.invalid ? true : undefined}
          aria-describedby={helpId}
          onChange={(e) => hex.change(e.target.value)}
          onKeyDown={keys(hex, (e) => {
            if (e.key !== "ArrowDown" || e.altKey || e.metaKey || e.ctrlKey) return false;
            okRef.current?.focus();
            return true;
          })}
          onBlur={hex.commit}
        />
        <Help id={helpId}>A hex colour applies as you type. Down arrow: the oklch field.</Help>
        <Reset keyName={keyName} label={label} edited={edited} onReset={(k) => { hex.clear(); ok.clear(); setClampedTo(null); reset(k); }} />
        {onDelete && (
          <ChromeButton size="icon" quiet icon="close" aria-label={`Delete ${label}`} title="Delete this custom token" testId={`foundry-delete-${keyName}`} onClick={() => onDelete(keyName)} />
        )}
      </div>
      <div className="fc-control__sub">
        <label className="fc-control__unit" htmlFor={okId}>
          oklch
        </label>
        <input
          id={okId}
          ref={okRef}
          className="fc-input fc-input--sub"
          data-testid={okId}
          value={ok.text(shown?.oklch ?? "")}
          placeholder={shown ? "" : "not a plain colour"}
          spellCheck={false}
          autoComplete="off"
          // Reached from the hex field with the Down arrow (the row is one tab stop); Up goes back.
          tabIndex={-1}
          aria-invalid={ok.invalid ? true : undefined}
          onChange={(e) => ok.change(e.target.value)}
          onKeyDown={keys(ok, (e) => {
            if (e.key !== "ArrowUp" || e.altKey || e.metaKey || e.ctrlKey) return false;
            hexRef.current?.focus();
            return true;
          })}
          onBlur={ok.commit}
        />
      </div>
    </div>
  );
});

// ---------------------------------------------------------------------------------------------------

export interface ScalarFieldProps extends FieldActions {
  keyName: string;
  label: string;
  value: string;
  tier?: Tier;
  edited?: boolean;
  parse: (text: string) => Parsed;
  /**
   * When a valid value applies: as it is typed ("now", lengths and numbers) or when the typing pauses ("pause", a
   * custom token, whose any text is a value).
   */
  applies?: "now" | "pause";
  /** Up / Down on the field: the text one step up or down (Shift: ten), or null when it is not a plain number. */
  step?: (text: string, dir: 1 | -1, big: boolean) => string | null;
  /** A slider in px beside the field (radius, U2 walk "drag radius"). */
  slider?: { min: number; max: number; step: number };
  onDelete?: (key: string) => void;
  hint?: ReactNode;
}

/** A length in px for the slider (rem and em at 16px); 0 when it is not a plain length. */
export function lengthToPx(v: string): number {
  const m = /^\s*(-?\d*\.?\d+)\s*(px|rem|em)?\s*$/i.exec(v);
  if (!m) return 0;
  const n = parseFloat(m[1]!);
  return (m[2] ?? "px").toLowerCase() === "px" ? n : n * 16;
}

export const ScalarField = memo(function ScalarField({ keyName, label, value, tier = "token", edited, parse, applies = "now", step, slider, set, reset, onDelete, hint }: ScalarFieldProps) {
  const id = `foundry-input-${keyName}`;
  const helpId = useId();
  const field = useTyping(
    value,
    (text) => {
      const r = parse(text);
      return r.ok ? { ok: true, value: r.value, when: applies } : r;
    },
    (r) => {
      if (r.value === value) return value;
      set(keyName, r.value);
      return r.value;
    },
    (origin) => set(keyName, origin),
  );
  const px = slider ? Math.round(lengthToPx(value)) : 0;
  const text = field.text(value);

  return (
    <div className="fc-control" data-testid={`foundry-control-${keyName}`}>
      <Head label={label} keyName={keyName} tier={tier} htmlFor={id} flags={field.invalid && <Invalid why={field.invalid.why} />} />
      <div className="fc-control__body">
        {slider && (
          <span className="fc-range" data-testid={`foundry-slider-${keyName}`}>
            <input
              type="range"
              min={slider.min}
              max={Math.max(slider.max, px)}
              step={slider.step}
              value={px}
              aria-label={`${label} in px`}
              // For the pointer: the field beside it is the row's tab stop and steps with Up and Down.
              tabIndex={-1}
              onChange={(e) => {
                field.clear();
                set(keyName, `${e.target.value}px`);
              }}
            />
          </span>
        )}
        <input
          id={id}
          className={slider ? "fc-input fc-input--short" : "fc-input"}
          data-testid={id}
          value={text}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={field.invalid ? true : undefined}
          aria-describedby={step ? helpId : undefined}
          onChange={(e) => field.change(e.target.value)}
          onKeyDown={keys(field, (e) => {
            if (!step || (e.key !== "ArrowUp" && e.key !== "ArrowDown") || e.altKey || e.metaKey || e.ctrlKey) return false;
            const next = step(text, e.key === "ArrowUp" ? 1 : -1, e.shiftKey);
            if (next === null) return false;
            field.change(next);
            return true;
          })}
          onBlur={field.commit}
        />
        {step && <Help id={helpId}>Applies as you type. Up and Down arrows step it; Shift steps by ten.</Help>}
        <Reset keyName={keyName} label={label} edited={edited} onReset={(k) => { field.clear(); reset(k); }} />
        {onDelete && (
          <ChromeButton size="icon" quiet icon="close" aria-label={`Delete ${label}`} title="Delete this custom token" testId={`foundry-delete-${keyName}`} onClick={() => onDelete(keyName)} />
        )}
      </div>
      {hint && <p className="fc-control__hint">{hint}</p>}
    </div>
  );
});

// ---------------------------------------------------------------------------------------------------

export type FontStatus = "loading" | "loaded" | "failed" | undefined;

export interface FontFieldProps extends FieldActions {
  keyName: string;
  label: string;
  value: string;
  edited?: boolean;
  status: FontStatus;
  /** Turn the typed family into a stack; the caller also asks Google Fonts for it. */
  pick: (key: string, text: string) => Parsed;
}

/** A face by family name (U2 AC 6, 13): the preview falls back to the stack when it cannot load. */
export const FontField = memo(function FontField({ keyName, label, value, edited, status, pick, set, reset }: FontFieldProps) {
  const families = fontFamilies(value);
  const first = families[0] ?? "";
  const id = `foundry-input-${keyName}`;
  const field = useTyping(
    value,
    (text) => {
      const r = fontStackFrom(keyName, text, value);
      if (!r.ok) return r;
      // A family Google Fonts serves (or one the preview or the system has) applies when the typing pauses; any other
      // name waits for Enter, so a half-typed name is never requested.
      return { ok: true, value: r.value, when: !text.includes(",") && knownFamily(text) ? "pause" : "commit" };
    },
    (r, text) => {
      // The same stack again is a no-op, unless its face failed to load: then typing it again asks once more.
      if (r.value === value && status !== "failed") return value;
      const p = pick(keyName, text);
      return p.ok ? p.value : value;
    },
    (origin) => set(keyName, origin),
  );
  const fallback = families.slice(1).join(", ") || "the browser's default";

  return (
    <div className="fc-control" data-testid={`foundry-control-${keyName}`}>
      <Head label={label} keyName={keyName} tier="token" htmlFor={id} flags={field.invalid && <Invalid why={field.invalid.why} />} />
      <div className="fc-control__body">
        <input
          id={id}
          className="fc-input fc-input--font"
          data-testid={id}
          value={field.text(first)}
          spellCheck={false}
          autoComplete="off"
          aria-describedby={`${id}-stack`}
          onChange={(e) => field.change(e.target.value)}
          onKeyDown={keys(field)}
          onBlur={field.commit}
        />
        <Reset keyName={keyName} label={label} edited={edited} onReset={(k) => { field.clear(); reset(k); }} />
      </div>
      <p className="fc-control__hint" id={`${id}-stack`}>
        {status === "failed" ? (
          <>
            <Flag tone="warning" small icon="warning" testId="foundry-font-warning">
              Not loaded
            </Flag>{" "}
            {first} did not load from Google Fonts; the preview falls back to {fallback}.
          </>
        ) : status === "loading" ? (
          <>Loading {first} from Google Fonts…</>
        ) : (
          <span className="fc-control__stack">{value}</span>
        )}
      </p>
    </div>
  );
});

// ---------------------------------------------------------------------------------------------------

export interface EnumFieldProps {
  keyName: string;
  label: string;
  value: string;
  tier: Tier;
  edited?: boolean;
  options: readonly string[];
  /** Test id per option; `foundry-option-<key>-<value>` by default. */
  optionId?: (value: string) => string;
  optionLabel?: (value: string) => string;
  set: (key: string, value: string) => void;
  reset: (key: string) => void;
  hint?: ReactNode;
  /** A flag beside the label (U6: the Hover control carries the failing state pairs). */
  flag?: ReactNode;
}

export const EnumField = memo(function EnumField({ keyName, label, value, tier, edited, options, optionId, optionLabel, set, reset, hint, flag }: EnumFieldProps) {
  return (
    <div className="fc-control" data-testid={`foundry-control-${keyName}`}>
      <Head label={label} keyName={keyName} tier={tier} flags={flag} />
      <div className="fc-control__body">
        <Segmented
          label={label}
          value={value}
          className="fc-control__segmented"
          onChoose={(v) => v !== value && set(keyName, v)}
          options={options.map((o) => ({ value: o, label: optionLabel ? optionLabel(o) : o, testId: optionId ? optionId(o) : `foundry-option-${keyName}-${o}` }))}
        />
        <Reset keyName={keyName} label={label} edited={edited} onReset={reset} />
      </div>
      {hint && <p className="fc-control__hint">{hint}</p>}
    </div>
  );
});
