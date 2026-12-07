// The import flow's logic (U3, foundry-cxu): what a dropped, picked or pasted text becomes, and the bundle a
// report would create with its remaps applied. The preview shows that bundle while the report is open (W-U3:
// "remap an unmapped value to Panel and see --card change"); confirming stores it.
import {
  ROLES, fillRoles, importDesignMd, validateBundle, type Bundle, type ImportReport, type ImportResult, type RoleGroup,
} from "@foundry/engine";

export interface ImportSource {
  /** The file's name, or null for pasted text. */
  fileName: string | null;
}

export type Imported =
  /** A DESIGN.md: a report to read, remap and confirm. */
  | { kind: "report"; result: ImportResult & { bundle: Bundle }; source: ImportSource }
  /** A `*.foundry.json`: a bundle as it is (U5 AC 9), no report. */
  | { kind: "bundle"; bundle: Bundle; source: ImportSource }
  /** Nothing to create: the reasons, and the report when the text was a DESIGN.md. */
  | { kind: "error"; errors: string[]; report?: ImportReport; source: ImportSource };

const looksLikeJson = (text: string, source: ImportSource) =>
  /\.json$/i.test(source.fileName ?? "") || (/^\s*\{/.test(text) && !/^\s*---/.test(text));

/** Read an import's text: a bundle file or a DESIGN.md. */
export function readImport(text: string, source: ImportSource): Imported {
  if (!text.trim()) return { kind: "error", errors: ["The text is empty: drop, choose or paste a DESIGN.md."], source };
  if (looksLikeJson(text, source)) {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return { kind: "error", errors: [`Not JSON: ${(e as Error).message}`], source };
    }
    const v = validateBundle(data);
    if (!v.ok) return { kind: "error", errors: [...v.missing.map((m) => `missing ${m}`), ...v.errors].slice(0, 12), source };
    return { kind: "bundle", bundle: data as Bundle, source };
  }
  const result = importDesignMd(text);
  if (!result.bundle || result.report.errors.length) return { kind: "error", errors: result.report.errors, report: result.report, source };
  return { kind: "report", result: result as ImportResult & { bundle: Bundle }, source };
}

/** Unmapped custom token → the role chosen for it ("" or absent: keep it as a custom token). */
export type Remaps = Readonly<Record<string, string>>;

/**
 * The bundle a report creates: the import with each remapped value moved from its custom token into the role
 * (light, and dark while dark is an unset copy — the copy the import holds, which for a Foundry export may
 * differ from light where its `dark-copy` says so), then every role the source left undefined filled from the
 * schema's fallbacks.
 */
export function importedBundle(bundle: Bundle, remaps: Remaps): Bundle {
  const roles = { ...bundle.modes.light.roles };
  const darkRoles = { ...bundle.modes.dark.roles };
  const custom = { ...bundle.custom };
  for (const [name, role] of Object.entries(remaps)) {
    if (!role || custom[name] === undefined) continue;
    roles[role] = custom[name]!;
    darkRoles[role] = custom[name]!;
    delete custom[name];
  }
  const light = { ...bundle.modes.light, roles };
  const dark = bundle.modes.dark.unset ? { ...bundle.modes.dark, roles: darkRoles } : bundle.modes.dark;
  return fillRoles({ ...bundle, custom, modes: { light, dark } });
}

/** Roles the source does not state (they follow their fallbacks in the created bundle). */
export function unstatedRoles(bundle: Bundle, remaps: Remaps): string[] {
  const stated = new Set([...Object.keys(bundle.modes.light.roles), ...Object.values(remaps).filter(Boolean)]);
  return ROLES.map((r) => r.key).filter((k) => !stated.has(k));
}

export const ROLE_GROUP_TITLES: Record<RoleGroup, string> = {
  surface: "Surfaces", text: "Text", brand: "Brand", line: "Lines", status: "Status", chart: "Chart",
  sidebar: "Sidebar", header: "Page header", code: "Code",
};

/** The remap choices, grouped as the controls panel groups them. */
export function roleOptions(): { group: RoleGroup; title: string; roles: { key: string; label: string }[] }[] {
  const groups = new Map<RoleGroup, { key: string; label: string }[]>();
  for (const r of ROLES) groups.set(r.group, [...(groups.get(r.group) ?? []), { key: r.key, label: r.label }]);
  return [...groups].map(([group, roles]) => ({ group, title: ROLE_GROUP_TITLES[group], roles }));
}
