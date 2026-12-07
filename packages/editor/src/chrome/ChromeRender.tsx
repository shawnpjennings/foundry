// G1 (foundry-64q): the static chrome render for checkpoint C2. The whole shell with placeholder
// content, drawer open, so every chrome surface is on screen at 1440×900: header band, side rail,
// controls, preview well, Get Code drawer, status footer. No editor behaviour (that is U1).
import type { CSSProperties } from "react";
import { ChromeShell, type ChromeMode } from "./ChromeShell";
import { Icon, type IconName } from "./icons";
import { ChromeButton, ColorControl, EnumControl, Flag, ScalarControl, Section, Segmented } from "./parts";
import { PLACEHOLDER_BUNDLE, PLACEHOLDER_FONT_SANS, colorControls, designMdSample, neutral } from "./placeholder";
import "./preview-placeholder.css";

export interface ChromeRenderProps {
  chrome: ChromeMode;
  /** Called by the chrome toggle; the studio uses it to swap between the two static renders. */
  onToggleChrome?: () => void;
}

/** The rail, as the live studio draws it: an icon over its visible label (foundry-h7r). */
const RAIL: { id: string; label: string; icon: IconName; short?: string }[] = [
  { id: "color", label: "Color", icon: "color" },
  { id: "type", label: "Type", icon: "type" },
  { id: "shape", label: "Shape", icon: "shape" },
  { id: "space", label: "Space", icon: "space" },
  { id: "elevation", label: "Elevation", icon: "elevation" },
  { id: "behavior", label: "Behavior", icon: "behavior" },
  { id: "icons", label: "Icons", icon: "icons" },
  { id: "sidebar", label: "Sidebar", icon: "sidebar" },
  { id: "header", label: "Header", icon: "header" },
  { id: "custom", label: "Custom tokens", icon: "custom", short: "Custom" },
];

/** The open Color section shows a sample of its rows, including one with a contrast flag. */
const SHOWN_COLORS: string[] = ["background", "foreground", "primary", "dim"];

const TABS: { id: string; label: string }[] = [
  { id: "designmd", label: "DESIGN.md" },
  { id: "css", label: "theme.css" },
  { id: "tailwind", label: "Tailwind" },
  { id: "tokens", label: "tokens.json" },
  { id: "handoff", label: "HANDOFF.md" },
  { id: "install", label: "Install" },
  { id: "registry", label: "Registry" },
];

function Header({ chrome, onToggleChrome }: ChromeRenderProps) {
  const next = chrome === "light" ? "dark" : "light";
  return (
    <>
      <div className="fc-brand" data-testid="foundry-wordmark">
        <span className="fc-brand__mark" aria-hidden="true">
          <span className="fc-brand__glyph">F</span>
        </span>
        <span className="fc-wordmark-text">Foundry</span>
      </div>
      <span className="fc-header__divider" aria-hidden="true" />
      <ChromeButton testId="foundry-switcher" className="fc-switcher" aria-haspopup="listbox" aria-label={`Bundle: ${PLACEHOLDER_BUNDLE}`}>
        <span className="fc-switcher__name">
          {PLACEHOLDER_BUNDLE}
          <span className="fc-switcher__kind">Preset</span>
        </span>
        <Icon name="chevron-down" size={16} />
      </ChromeButton>
      <Flag tone="dirty" testId="foundry-dirty">
        Unsaved
      </Flag>
      <span className="fc-header__spacer" />
      <div className="fc-header__group">
        <ChromeButton icon="import" testId="foundry-import">
          Import
        </ChromeButton>
        <ChromeButton variant="primary" icon="save" testId="foundry-save">
          Save
        </ChromeButton>
        <ChromeButton icon="code" testId="foundry-open-code" aria-pressed={true} aria-expanded={true}>
          Get code
        </ChromeButton>
      </div>
      <span className="fc-header__divider" aria-hidden="true" />
      <ChromeButton icon="contrast" testId="foundry-chrome-toggle" aria-label={`Chrome: ${chrome}. Switch to ${next}.`} title={`Switch the chrome to ${next}`} onClick={onToggleChrome}>
        {chrome}
      </ChromeButton>
    </>
  );
}

function Rail() {
  return (
    <>
      {RAIL.map((r) => (
        <button key={r.id} type="button" className="fc-rail__item" aria-label={r.label} title={r.label} aria-current={r.id === "color" ? "true" : undefined}>
          <Icon name={r.icon} />
          <span className="fc-rail__label" aria-hidden="true">
            {r.short ?? r.label}
          </span>
        </button>
      ))}
      <span className="fc-rail__spacer" />
      <button type="button" className="fc-rail__item" aria-label="Rules" title="Rules" data-testid="foundry-rules-open">
        <Icon name="rules" />
        <span className="fc-rail__label" aria-hidden="true">
          Rules
        </span>
      </button>
    </>
  );
}

function Controls() {
  return (
    <>
      <div className="fc-controls__top">
        <div className="fc-controls__row">
          <span className="fc-overline">Editing</span>
          <span className="fc-control__key">mode</span>
        </div>
        <Segmented
          label="Editing mode"
          testId="foundry-mode-select"
          value="light"
          options={[
            { value: "light", label: "Light", testId: "foundry-mode-light" },
            { value: "dark", label: "Dark", testId: "foundry-mode-dark" },
            { value: "both", label: "Both", testId: "foundry-mode-both" },
          ]}
        />
      </div>
      <Section id="color" title="Color" count={14} open>
        {colorControls.filter((c) => SHOWN_COLORS.includes(c.key)).map((c) => (
          <ColorControl key={c.key} label={c.label} keyName={c.key} value={neutral.light[c.key]} flag={c.flag} />
        ))}
      </Section>
      <Section id="type" title="Type" count={9} open={false} />
      <Section id="shape" title="Shape" count={4} open>
        <ScalarControl label="Radius" keyName="radius" value={10} unit="px" fraction={10 / 24} />
      </Section>
      <Section id="space" title="Space" count={3} open={false} />
      <Section id="elevation" title="Elevation" count={2} open={false} />
      <Section id="behavior" title="Behavior" count={7} open>
        <EnumControl label="Hover" keyName="interaction" tier="variant" options={["shift", "invert", "accent"]} value="shift" />
      </Section>
      <Section id="icons" title="Icons" count={1} open={false} />
      <Section id="sidebar" title="Sidebar" count={8} open={false} />
      <Section id="header" title="Header" count={5} open={false} />
      <Section id="custom" title="Custom tokens" count={0} open={false} />
    </>
  );
}

function PreviewPlaceholder({ mode }: { mode: "light" | "dark" }) {
  const vars = Object.fromEntries(Object.entries(neutral[mode]).map(([k, v]) => [`--${k}`, v]));
  const style = { ...vars, "--font-sans": PLACEHOLDER_FONT_SANS } as CSSProperties;
  return (
    <div className="fpp" data-foundry-theme="neutral" data-mode={mode} data-testid={`foundry-preview-${mode}`} style={style}>
      <p className="fpp-eyebrow">
        {PLACEHOLDER_BUNDLE} · {mode}
      </p>
      <p className="fpp-h1">Settle the look.</p>
      <p className="fpp-p">Every component, in every state, lands here once the catalog is in.</p>
      <div className="fpp-row">
        <span className="fpp-btn fpp-btn--primary">Primary</span>
        <span className="fpp-btn fpp-btn--secondary">Secondary</span>
        <span className="fpp-btn fpp-btn--outline">Outline</span>
      </div>
      <div className="fpp-field">
        <span className="fpp-label">Email</span>
        <span className="fpp-input">you@example.com</span>
      </div>
      <div className="fpp-card">
        <p className="fpp-card-title">Card title</p>
        <div className="fpp-bar" />
        <div className="fpp-bar fpp-bar--short" />
      </div>
      <p className="fpp-note">Placeholder. The kitchen sink (K3) renders here.</p>
    </div>
  );
}

function WellBar() {
  return (
    <>
      <div className="fc-well__title">
        <h2 className="fc-panel-title">Preview</h2>
        <span className="fc-overline">{PLACEHOLDER_BUNDLE}</span>
      </div>
      <Segmented
        label="Preview backdrop"
        value="gray"
        className="fc-backdrop-switch"
        options={(["white", "black", "gray"] as const).map((b) => ({
          value: b,
          testId: `foundry-backdrop-${b}`,
          label: (
            <>
              <span className={`fc-swatch-chip fc-swatch-chip--${b}`} aria-hidden="true" />
              {b}
            </>
          ),
        }))}
      />
    </>
  );
}

function Well() {
  return (
    <>
      <div className="fc-well__pane">
        <span className="fc-overline">Light</span>
        <PreviewPlaceholder mode="light" />
      </div>
      <div className="fc-well__pane">
        <span className="fc-overline">Dark</span>
        <PreviewPlaceholder mode="dark" />
      </div>
    </>
  );
}

function CodeLine({ text }: { text: string }) {
  const m = /^(\s*)([\w-]+):(.*)$/.exec(text);
  if (!m) return <span>{text || " "}</span>;
  return (
    <span>
      {m[1]}
      <span className="fc-code__key">{m[2]}</span>:{m[3]}
    </span>
  );
}

function Drawer() {
  return (
    <>
      <div className="fc-drawer__head">
        <div className="fc-drawer__title">
          <h2 className="fc-panel-title">Get code</h2>
          <span className="fc-overline">{PLACEHOLDER_BUNDLE}</span>
        </div>
        <ChromeButton size="icon" quiet icon="close" aria-label="Close Get Code" title="Close (Esc)" />
      </div>
      <div className="fc-tabs" role="tablist" aria-label="Export format">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" className="fc-tab" aria-selected={t.id === "designmd"} data-testid={`foundry-code-${t.id}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="fc-drawer__body" role="tabpanel" aria-label="DESIGN.md">
        <div className="fc-drawer__meta">
          <span className="fc-value">design/DESIGN.md</span>
          <span className="fc-overline">Google DESIGN.md · alpha</span>
        </div>
        <pre className="fc-code" data-testid="foundry-code-content">
          <code>
            {designMdSample.map((line, i) => (
              <span className="fc-code__line" key={i}>
                <span className="fc-code__num">{i + 1}</span>
                <CodeLine text={line} />
              </span>
            ))}
          </code>
        </pre>
      </div>
      <div className="fc-drawer__actions">
        <ChromeButton icon="copy" testId="foundry-code-copy">
          Copy
        </ChromeButton>
        <ChromeButton variant="primary" icon="download" testId="foundry-download-bundle">
          Download bundle
        </ChromeButton>
      </div>
    </>
  );
}

function Footer() {
  return (
    <>
      <div className="fc-footer__item fc-overline">
        Bundle <span className="fc-value">{PLACEHOLDER_BUNDLE}</span>
      </div>
      <div className="fc-footer__item fc-overline">
        Editing <span className="fc-value">light</span>
      </div>
      <span className="fc-footer__spacer" />
      <div className="fc-footer__item fc-footer__item--end">
        <button type="button" className="fc-footer__contrast" data-testid="foundry-contrast-summary" aria-label="1 contrast pair failing. Open the contrast panel.">
          <Flag tone="warning" icon="warning">
            1 pair failing
          </Flag>
        </button>
      </div>
      <div className="fc-footer__item fc-footer__item--end fc-overline">Static chrome render · G1</div>
    </>
  );
}

export function ChromeRender({ chrome, onToggleChrome }: ChromeRenderProps) {
  return (
    <ChromeShell
      chrome={chrome}
      backdrop="gray"
      drawerOpen
      header={<Header chrome={chrome} onToggleChrome={onToggleChrome} />}
      rail={<Rail />}
      controls={<Controls />}
      wellBar={<WellBar />}
      well={<Well />}
      drawer={<Drawer />}
      footer={<Footer />}
    />
  );
}
