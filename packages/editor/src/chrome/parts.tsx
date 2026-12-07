// Chrome building blocks (DESIGN.md § Components). Presentational only: they carry the classes
// and ARIA the chrome CSS keys off; behaviour is the caller's (U1 wires it).
import type { ButtonHTMLAttributes, CSSProperties, KeyboardEvent, ReactNode, Ref } from "react";
import { Icon, type IconName } from "./icons";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export interface ChromeButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  size?: "md" | "sm" | "icon";
  /** Borderless until hovered (icon buttons inside dense rows). */
  quiet?: boolean;
  icon?: IconName;
  testId?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function ChromeButton({ variant = "secondary", size = "md", quiet, icon, testId, className, children, ...rest }: ChromeButtonProps) {
  return (
    <button
      type="button"
      data-testid={testId}
      className={cx("fc-btn", variant === "primary" && "fc-btn--primary", size === "sm" && "fc-btn--sm", size === "icon" && "fc-btn--icon", quiet && "fc-btn--quiet", className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === "md" ? 18 : 16} />}
      {children}
    </button>
  );
}

export type Tier = "token" | "variant" | "rule";

/**
 * Outlined square badge naming a control's tier (DESIGN.md: never filled with an accent). The label is written in
 * capitals, not only drawn so by CSS, so its text reads as it looks (W-DoD step 7: the new rule's badge is "RULE").
 */
export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span className="fc-badge" data-testid={`foundry-tier-${tier}`} title={`Tier: ${tier}`}>
      {tier.toUpperCase()}
    </span>
  );
}

/** Orange unsaved flag or saffron warning flag; black text on both, always. */
export function Flag({ tone, small, icon, children, testId }: { tone: "dirty" | "warning"; small?: boolean; icon?: IconName; children: ReactNode; testId?: string }) {
  return (
    <span className={cx("fc-flag", `fc-flag--${tone}`, small && "fc-flag--sm")} data-testid={testId}>
      {icon && <Icon name={icon} size={small ? 12 : 14} />}
      {children}
    </span>
  );
}

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  testId?: string;
  title?: string;
}

/**
 * A row of mutually exclusive choices; the chosen one reads as selected (inverted fill). One tab stop (foundry-clx): Tab
 * lands on the chosen option, the arrow keys (and Home, End) move between the options, Enter or Space chooses.
 */
export function Segmented({
  label, options, value, testId, className, onChoose,
}: {
  label: string;
  options: SegmentedOption[];
  value: string;
  testId?: string;
  className?: string;
  onChoose?: (value: string) => void;
}) {
  const stop = options.some((o) => o.value === value) ? value : options[0]?.value;
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button"));
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    e.preventDefault();
    const to = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : (at + step + buttons.length) % buttons.length;
    buttons[to]?.focus();
  };
  return (
    <div className={cx("fc-segmented", className)} role="group" aria-label={label} data-testid={testId} onKeyDown={move}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="fc-btn"
          aria-pressed={o.value === value}
          tabIndex={o.value === stop ? undefined : -1}
          data-testid={o.testId}
          title={o.title}
          onClick={onChoose ? () => onChoose(o.value) : undefined}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A collapsible control section: Archivo Black title, chevron, control count, and an optional flag. */
export function Section({
  id, title, count, countLabel, open, children, onToggle, domId, flag,
}: {
  id: string;
  title: string;
  count: number;
  /** What the count means, read out instead of "N controls" (a search: "3 of 45 controls match"). */
  countLabel?: string;
  open: boolean;
  children?: ReactNode;
  onToggle?: () => void;
  /** The section element's id (the side rail scrolls to it). */
  domId?: string;
  /** A flag beside the heading (U6: failing contrast pairs inside the section). Shown open or closed. */
  flag?: ReactNode;
}) {
  const bodyId = `fc-section-${id}`;
  return (
    <section className="fc-section" data-open={open} data-testid={`foundry-ctl-${id}`} id={domId}>
      <h3 className="fc-section__heading">
        <button type="button" className="fc-section__head" aria-expanded={open} aria-controls={bodyId} data-testid={`foundry-ctl-${id}-toggle`} onClick={onToggle}>
          <Icon name="chevron-down" size={16} className="fc-section__chevron" />
          <span className="fc-panel-title fc-section__title">{title}</span>
          <span className="fc-section__count" aria-label={countLabel ?? `${count} controls`} title={countLabel ?? `${count} controls`}>
            {count}
          </span>
        </button>
        {flag && <span className="fc-section__flag">{flag}</span>}
      </h3>
      <div className="fc-section__body" id={bodyId}>
        {children}
      </div>
    </section>
  );
}

/** Frame + theme fill. The fill is theme data, so it sits inside [data-foundry-theme]. */
export function Swatch({ value, label }: { value: string; label: string }) {
  return (
    <span className="fc-swatch" role="img" aria-label={`${label} ${value}`}>
      <span className="fc-swatch__fill" data-foundry-theme="" style={{ background: value } as CSSProperties} />
    </span>
  );
}

/** One colour control: label + key + flag + tier badge (laid out as the live row, foundry-f0a), then swatch, hex field and reset. */
export function ColorControl({ label, keyName, value, flag }: { label: string; keyName: string; value: string; flag?: string }) {
  const inputId = `foundry-hex-${keyName}`;
  return (
    <div className="fc-control" data-testid={`foundry-control-${keyName}`}>
      <div className="fc-control__head">
        <label className="fc-control__label" htmlFor={inputId}>
          <span className="fc-overline fc-control__name">{label}</span>
          <span className="fc-control__key">{keyName}</span>
        </label>
        <span className="fc-control__meta">
          {flag && (
            <Flag tone="warning" small testId="foundry-contrast-flag">
              {flag}
            </Flag>
          )}
          <TierBadge tier="token" />
        </span>
      </div>
      <div className="fc-control__body">
        <Swatch value={value} label={label} />
        <input id={inputId} className="fc-input" data-testid={inputId} defaultValue={value.toUpperCase()} spellCheck={false} autoComplete="off" />
        <ChromeButton size="icon" quiet icon="reset" aria-label={`Reset ${label} to preset`} title="Reset to preset" testId={`foundry-reset-${keyName}`} />
      </div>
    </div>
  );
}

/** A scalar control drawn static: label, badge, track, number field, reset. */
export function ScalarControl({ label, keyName, value, unit, fraction }: { label: string; keyName: string; value: number; unit: string; fraction: number }) {
  const inputId = `foundry-input-${keyName}`;
  return (
    <div className="fc-control" data-testid={`foundry-control-${keyName}`}>
      <div className="fc-control__head">
        <label className="fc-control__label" htmlFor={inputId}>
          <span className="fc-overline fc-control__name">{label}</span>
          <span className="fc-control__key">{keyName}</span>
        </label>
        <span className="fc-control__meta">
          <TierBadge tier="token" />
        </span>
      </div>
      <div className="fc-control__body">
        <span className="fc-slider" aria-hidden="true">
          <span className="fc-slider__track" />
          <span className="fc-slider__thumb" style={{ left: `${Math.round(fraction * 100)}%` }} />
        </span>
        <input id={inputId} className="fc-input fc-input--short" data-testid={inputId} defaultValue={`${value}${unit}`} spellCheck={false} autoComplete="off" />
        <ChromeButton size="icon" quiet icon="reset" aria-label={`Reset ${label} to preset`} title="Reset to preset" testId={`foundry-reset-${keyName}`} />
      </div>
    </div>
  );
}

/** An enum control: label, badge, then one segmented button per value. */
export function EnumControl({ label, keyName, tier, options, value }: { label: string; keyName: string; tier: Tier; options: string[]; value: string }) {
  return (
    <div className="fc-control" data-testid={`foundry-control-${keyName}`}>
      <div className="fc-control__head">
        <span className="fc-control__label">
          <span className="fc-overline fc-control__name">{label}</span>
          <span className="fc-control__key">{keyName}</span>
        </span>
        <span className="fc-control__meta">
          <TierBadge tier={tier} />
        </span>
      </div>
      <div className="fc-control__body">
        <Segmented
          label={label}
          value={value}
          className="fc-control__segmented"
          options={options.map((o) => ({ value: o, label: o, testId: `foundry-option-${keyName}-${o}` }))}
        />
      </div>
    </div>
  );
}
