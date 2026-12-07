// The controls pane (U2, foundry-1i8; U8, foundry-m1m): the controls search, the editing-mode select, then one
// collapsible section per schema section (colour, type, shape, space, elevation, behavior, icons, sidebar, header) and
// the custom tokens. Each control subscribes to its own value in the store for the mode being edited and writes
// through it; the tier badge comes from the schema (U2 AC 2). An edit re-renders the control it changed, nothing else
// in the pane.
//
// Finding things (foundry-h7r): the search at the top filters the rows by label, key, section, group and the other
// names a person may use ("hover", "corners"), opening the sections that hold a match, and lists the places that
// match too (the Rules, Contrast, Import and Get Code panels, the editing mode, the bundle's actions, the preview's
// sections). Enter goes to the first match. An open section offers "Show in preview", which brings the part of the
// preview it changes into view, so a control and its effect are on screen together.
//
// Contrast flags (U6, foundry-8tt): a colour control whose value fails as a foreground carries a saffron flag;
// a section header carries one while any control inside it fails, open or closed; the Behavior section and its
// Hover control carry the failing state pairs. Each subscribes to a string, so only the parts whose flag
// changes re-render.
import { memo, useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { firstFontFamily, isCssColor, type ControlDef, type ModeName } from "@foundry/engine";
import { ChromeButton, Section, Segmented } from "../chrome/parts";
import { Icon } from "../chrome/icons";
import { EDITING_MODES, editedModes, type EditingMode } from "../preview/editing";
import {
  CONTROL_BY_KEY, SECTION_ORDER, SECTION_PREVIEW, SECTION_TITLES, bestControl, controlEdited, matchesWords, parseCustom, parseScalar, queryWords, readControl, searchControls,
  sectionControls, sectionGroups, stepScalar, type Parsed, type SectionId,
} from "./controls";
import { ColorField, EnumField, FontField, ScalarField, type FieldActions, type FontStatus } from "./fields";
import { readFlag, roleFlag, sectionFlag, statesFlag } from "./contrast";
import { RoleFlag, SectionFlag } from "./ContrastPanel";
import { targetModes, type EditorState, type EditorStore } from "./store";
import { useEditor } from "./use-editor";

/** A place the search can take a person to that is not a control row: a panel, an action, a part of the preview. */
export interface SearchPlace {
  id: string;
  /** What the result button says ("Open Rules"). */
  label: string;
  /** Other words it is found by. */
  words: string;
  run: () => void;
}

export interface ControlsPanelProps {
  store: EditorStore;
  open: ReadonlySet<SectionId>;
  onToggle: (section: SectionId) => void;
  onEditing: (mode: EditingMode) => void;
  actions: FieldActions;
  custom: FieldActions & { remove: (key: string) => void };
  pickFont: (key: string, text: string) => Parsed;
  fontStatus: (family: string) => FontStatus;
  /** A contrast flag was clicked: open the contrast panel at a role's rows (`key@bg@mode` for its worst pair), or at the states ("states"). */
  onContrast?: (target: string) => void;
  /** Bring a kitchen-sink section of the preview into view (foundry-h7r). */
  onShowInPreview?: (previewSection: string) => void;
  /** Places the search lists beside the control rows. */
  places?: readonly SearchPlace[];
  /** Changes when the studio takes the person to a section (the rail, a contrast row): the search clears. */
  navigated?: number;
}

const MODE_LABEL: Record<EditingMode, string> = { light: "Light", dark: "Dark", both: "Both" };
const RADIUS_SLIDER = { min: 0, max: 48, step: 1 };

/** Option labels a person reads (the stored value stays the schema's). */
const OPTION_LABEL: Record<string, (v: string) => string> = {
  "header-sticky": (v) => (v === "true" ? "Sticky" : "Scrolls"),
  icons: (v) => ({ lucide: "Lucide", tabler: "Tabler", ph: "Phosphor", none: "None" })[v] ?? v,
};
const OPTION_ID: Record<string, (v: string) => string> = { icons: (v) => `foundry-icons-${v}` };
const ICONS_HINT = "Iconify sets: every preview icon redraws from the one chosen. None hides decorative icons and keeps functional ones (in Lucide). Tabler and Phosphor load from api.iconify.design; a dashed box stands in until they arrive.";

const selectEditing = (s: EditorState) => s.editing;
const labelOf = (key: string) => CONTROL_BY_KEY.get(key)?.label ?? key;
const selectCustom = (s: EditorState) => s.bundle.custom;

/** A control row's main field: what Enter in the search focuses for the control a query means most. */
const MAIN_FIELD = 'input.fc-input:not([tabindex="-1"]), .fc-segmented > button:not([tabindex="-1"])';

export const ControlsPanel = memo(function ControlsPanel({
  store, open, onToggle, onEditing, actions, custom, pickFont, fontStatus, onContrast, onShowInPreview, places, navigated = 0,
}: ControlsPanelProps) {
  const editing = useEditor(store, selectEditing);
  const mode: ModeName = editing === "dark" ? "dark" : "light";
  // A search lasts until the person goes to a section another way (the rail, a contrast row): `navigated` changes
  // and the panel shows every section again, so the place they asked for is not filtered away.
  const [search, setSearch] = useState({ text: "", at: navigated });
  const query = search.at === navigated ? search.text : "";
  const setQuery = (text: string) => setSearch({ text, at: navigated });
  const rootRef = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => searchControls(query), [query]);
  const words = useMemo(() => queryWords(query), [query]);
  const placeHits = useMemo(() => (words.length ? (places ?? []).filter((p) => matchesWords(words, `${p.label} ${p.words}`)) : []), [words, places]);
  const searching = hits !== null;
  const customKeys = Object.keys(useEditor(store, selectCustom) ?? {});
  const customHits = searching ? customKeys.filter((k) => matchesWords(words, `${k} custom token`)) : null;
  const total = (hits?.size ?? 0) + (customHits?.length ?? 0);
  const best = useMemo(() => bestControl(query), [query]);

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && query) {
      e.preventDefault();
      e.stopPropagation();
      setQuery("");
    } else if ((e.key === "Enter" || e.key === "ArrowDown") && searching) {
      // The control the query means most ("canvas" → Canvas's hex field), else the first place ("rules" → Open Rules).
      const best = bestControl(query);
      const root = rootRef.current;
      const row = best ? root?.querySelector<HTMLElement>(`[data-testid="foundry-control-${CSS.escape(best)}"]`) : null;
      const first = row?.querySelector<HTMLElement>(MAIN_FIELD) ?? root?.querySelector<HTMLElement>(".fc-search__places button") ?? root?.querySelector<HTMLElement>(`[data-testid^="foundry-control-"] :is(${MAIN_FIELD})`);
      if (!first) return;
      e.preventDefault();
      first.scrollIntoView({ block: "center" });
      first.focus({ preventScroll: true });
      if (first instanceof HTMLInputElement) first.select();
    }
  };

  return (
    <div className="fc-controls__inner" ref={rootRef}>
      <div className="fc-search" role="search">
        <label className="fc-overline fc-search__label" htmlFor="fc-controls-search">
          Find
        </label>
        <span className="fc-search__field">
          <Icon name="search" size={16} className="fc-search__icon" />
          <input
            id="fc-controls-search"
            type="text"
            className="fc-input fc-search__input"
            data-testid="foundry-controls-search"
            data-skip-target=""
            placeholder="Canvas, hover, radius, rules…"
            value={query}
            spellCheck={false}
            autoComplete="off"
            aria-describedby="fc-controls-search-status"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onSearchKey}
          />
          {query && <ChromeButton size="icon" quiet icon="close" aria-label="Clear the search" title="Clear the search (Esc)" onClick={() => setQuery("")} />}
        </span>
        <p className="fc-search__status" id="fc-controls-search-status" role="status" aria-live="polite">
          {searching ? (
            total + placeHits.length ? (
              <>
                {total ? `${total} ${total === 1 ? "control" : "controls"}` : ""}
                {total && placeHits.length ? " and " : ""}
                {placeHits.length ? `${placeHits.length} ${placeHits.length === 1 ? "place" : "places"}` : ""}
                {total + placeHits.length === 1 ? " matches" : " match"} &ldquo;{query.trim()}&rdquo;. Enter goes to {best ? labelOf(best) : (placeHits[0]?.label ?? "the first")}.
              </>
            ) : (
              <>Nothing matches &ldquo;{query.trim()}&rdquo;. Try a label (Canvas), a key (background) or a section (Sidebar).</>
            )
          ) : null}
        </p>
        {placeHits.length > 0 && (
          <ul className="fc-search__places" aria-label="Places">
            {placeHits.map((p) => (
              <li key={p.id}>
                <ChromeButton size="sm" className="fc-search__place" onClick={p.run}>
                  {p.label}
                </ChromeButton>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="fc-controls__top">
        <div className="fc-controls__row">
          <span className="fc-overline" id="fc-editing-label">
            Editing
          </span>
          <span className="fc-control__key">{editing === "both" ? "mode: light + dark, linked" : "mode"}</span>
        </div>
        <Segmented
          label="Editing mode"
          testId="foundry-mode-select"
          value={editing}
          onChoose={(m) => onEditing(m as EditingMode)}
          options={EDITING_MODES.map((m) => ({ value: m, label: MODE_LABEL[m], testId: `foundry-mode-${m}` }))}
        />
      </div>
      {SECTION_ORDER.map((id) =>
        id === "custom" ? (
          customHits && !customHits.length ? null : (
            <CustomSection key={id} store={store} open={searching || open.has(id)} only={customHits} onToggle={onToggle} actions={custom} />
          )
        ) : (
          <SchemaSection
            key={id}
            id={id}
            open={open.has(id)}
            only={hits}
            onToggle={onToggle}
            store={store}
            mode={mode}
            actions={actions}
            pickFont={pickFont}
            fontStatus={fontStatus}
            onContrast={onContrast}
            onShowInPreview={onShowInPreview}
          />
        ),
      )}
    </div>
  );
});

interface RowProps {
  store: EditorStore;
  mode: ModeName;
  actions: FieldActions;
  pickFont: ControlsPanelProps["pickFont"];
  fontStatus: ControlsPanelProps["fontStatus"];
  onContrast?: ControlsPanelProps["onContrast"];
}

const noFlag = () => "";

const SchemaSection = memo(function SchemaSection({
  id, open, only, onToggle, onShowInPreview, ...row
}: RowProps & { id: Exclude<SectionId, "custom">; open: boolean; only: ReadonlySet<string> | null; onToggle: (s: SectionId) => void; onShowInPreview?: (s: string) => void }) {
  const allGroups = useMemo(() => sectionGroups(id), [id]);
  const groups = useMemo(
    () => (only ? allGroups.map((g) => ({ ...g, controls: g.controls.filter((c) => only.has(c.key)) })).filter((g) => g.controls.length) : allGroups),
    [allGroups, only],
  );
  const all = useMemo(() => sectionControls(id).length, [id]);
  const count = only ? groups.reduce((n, g) => n + g.controls.length, 0) : all;
  // The section's contrast flag subscribes on its own, so a flag change never re-renders the section's controls.
  const colorKeys = useMemo(() => sectionControls(id).filter((d) => d.kind === "color").map((d) => d.key), [id]);
  const flagEl = useMemo(
    () => (id === "behavior" || colorKeys.length ? <SectionFlagSlot store={row.store} id={id} colorKeys={colorKeys} onContrast={row.onContrast} /> : null),
    [id, colorKeys, row.store, row.onContrast],
  );
  if (only && !count) return null;
  // Searching opens every section that holds a match.
  const shown = open || !!only;
  const preview = SECTION_PREVIEW[id];
  return (
    <Section
      id={id}
      domId={`fc-sec-${id}`}
      title={SECTION_TITLES[id]}
      count={count}
      countLabel={only ? `${count} of ${all} controls match` : undefined}
      open={shown}
      onToggle={() => onToggle(id)}
      flag={flagEl}
    >
      {shown && preview && onShowInPreview && (
        <p className="fc-section__show">
          <button type="button" className="fc-linkbtn" onClick={() => onShowInPreview(preview.id)} title={`Scroll the preview to ${preview.title}`}>
            Show in preview: {preview.title}
          </button>
        </p>
      )}
      {shown &&
        groups.map((g, i) => (
          <div key={g.title ?? i} className="fc-group" role={g.title ? "group" : undefined} aria-label={g.title ?? undefined}>
            {g.title && <p className="fc-group__title fc-overline">{g.title}</p>}
            {g.controls.map((def) => (
              <Control key={def.key} def={def} {...row} />
            ))}
          </div>
        ))}
    </Section>
  );
});

/** A section header's contrast flag: its colour controls as foregrounds, or (Behavior) the state pairs. */
function SectionFlagSlot({ store, id, colorKeys, onContrast }: { store: EditorStore; id: SectionId; colorKeys: readonly string[]; onContrast?: (t: string) => void }) {
  const select = useCallback(
    (s: EditorState) => (id === "behavior" ? statesFlag(s.bundle) : colorKeys.length ? sectionFlag(s.bundle, colorKeys, editedModes(s.editing)) : noFlag()),
    [id, colorKeys],
  );
  const flag = readFlag(useEditor(store, select));
  if (!flag) return null;
  // The flag opens the panel at its first failing control's rows (or the states).
  const first = colorKeys.find((k) => flag.lines.some((l) => l.includes(`(${k}) on`)));
  return <SectionFlag info={flag} what={id === "behavior" ? "state pair" : "colour"} onOpen={() => onContrast?.(id === "behavior" ? "states" : (first ?? colorKeys[0]!))} />;
}

/**
 * A colour control's contrast flag, subscribed on its own: when an edit makes a pair fail, pass or change its ratio,
 * the flag re-renders and the control around it does not (one canvas edit moves six flags; the walk's typed edit
 * reaches the preview within 100 ms, U2 AC 3).
 */
function RoleFlagSlot({ store, keyName, onContrast }: { store: EditorStore; keyName: string; onContrast?: (t: string) => void }) {
  const select = useCallback((s: EditorState) => roleFlag(s.bundle, keyName, editedModes(s.editing)), [keyName]);
  const flag = readFlag(useEditor(store, select));
  if (!flag) return null;
  return <RoleFlag info={flag} keyName={keyName} onOpen={() => onContrast?.(flag.bg ? `${keyName}@${flag.bg}@${flag.mode ?? ""}` : keyName)} />;
}

/** One schema control, subscribed to its own value, whether it is edited, and (Hover) its contrast flag; a colour's flag subscribes on its own. */
const Control = memo(function Control({ def, store, mode, actions, pickFont, fontStatus, onContrast }: RowProps & { def: ControlDef }) {
  const select = useCallback((s: EditorState) => readControl(s.bundle, def, mode), [def, mode]);
  const value = useEditor(store, select);
  const selectEdited = useCallback((s: EditorState) => controlEdited(s.bundle, s.base, def, targetModes(s)), [def]);
  const edited = useEditor(store, selectEdited);
  const selectFlag = useCallback((s: EditorState) => (def.key === "interaction" ? statesFlag(s.bundle) : noFlag()), [def]);
  const flag = readFlag(useEditor(store, selectFlag));
  switch (def.kind) {
    case "color":
      return (
        <ColorField
          keyName={def.key}
          label={def.label}
          value={value}
          edited={edited}
          set={actions.set}
          reset={actions.reset}
          contrast={<RoleFlagSlot store={store} keyName={def.key} onContrast={onContrast} />}
        />
      );
    case "font":
      return (
        <FontField keyName={def.key} label={def.label} value={value} edited={edited} status={fontStatus(firstFontFamily(value))} pick={pickFont} set={actions.set} reset={actions.reset} />
      );
    case "enum":
    case "boolean":
      return (
        <EnumField
          keyName={def.key}
          label={def.label}
          value={value}
          tier={def.tier}
          edited={edited}
          options={def.options ?? []}
          optionId={OPTION_ID[def.key]}
          optionLabel={OPTION_LABEL[def.key]}
          hint={def.key === "icons" ? ICONS_HINT : undefined}
          set={actions.set}
          reset={actions.reset}
          flag={flag ? <SectionFlag info={flag} what="state pair" onOpen={() => onContrast?.("states")} /> : null}
        />
      );
    default:
      return (
        <ScalarField
          keyName={def.key}
          label={def.label}
          value={value}
          tier={def.tier}
          edited={edited}
          parse={parserFor(def)}
          step={stepperFor(def)}
          slider={def.key === "radius" ? RADIUS_SLIDER : undefined}
          set={actions.set}
          reset={actions.reset}
        />
      );
  }
});

const parsers = new Map<string, (t: string) => Parsed>();
/** One stable parser per control (keeps the memoised fields from re-rendering). */
function parserFor(def: ControlDef): (t: string) => Parsed {
  let p = parsers.get(def.key);
  if (!p) {
    p = (t: string) => parseScalar(def, t);
    parsers.set(def.key, p);
  }
  return p;
}

type Stepper = (text: string, dir: 1 | -1, big: boolean) => string | null;
const steppers = new Map<string, Stepper | undefined>();
/** One stable Up / Down stepper per length or number control. */
function stepperFor(def: ControlDef): Stepper | undefined {
  if (!steppers.has(def.key)) steppers.set(def.key, def.kind === "length" || def.kind === "number" ? (t, d, b) => stepScalar(def, t, d, b) : undefined);
  return steppers.get(def.key);
}

/** Custom tokens (U2 AC 11): every `bundle.custom` entry, editable and deletable. */
const CustomSection = memo(function CustomSection({
  store, open, only, onToggle, actions,
}: { store: EditorStore; open: boolean; only: readonly string[] | null; onToggle: (s: SectionId) => void; actions: ControlsPanelProps["custom"] }) {
  const tokens = useEditor(store, selectCustom) ?? {};
  const keys = only ?? Object.keys(tokens);
  return (
    <Section id="custom" domId="fc-sec-custom" title={SECTION_TITLES.custom} count={keys.length} open={open} onToggle={() => onToggle("custom")}>
      {keys.length === 0 ? (
        <p className="fc-section__empty">No custom tokens. An import keeps the values it cannot map to a role here, as --name.</p>
      ) : (
        keys.map((k) => <CustomRow key={k} store={store} keyName={k} value={tokens[k] ?? ""} actions={actions} />)
      )}
    </Section>
  );
});

const CustomRow = memo(function CustomRow({ store, keyName, value, actions }: { store: EditorStore; keyName: string; value: string; actions: ControlsPanelProps["custom"] }) {
  const label = `--${keyName}`;
  const selectEdited = useCallback((s: EditorState) => (s.bundle.custom?.[keyName] ?? "") !== (s.base.custom?.[keyName] ?? ""), [keyName]);
  const edited = useEditor(store, selectEdited);
  return isCssColor(value) ? (
    <ColorField keyName={keyName} label={label} value={value} edited={edited} set={actions.set} reset={actions.reset} onDelete={actions.remove} />
  ) : (
    <ScalarField keyName={keyName} label={label} value={value} edited={edited} parse={parseCustom} applies="pause" set={actions.set} reset={actions.reset} onDelete={actions.remove} />
  );
});
