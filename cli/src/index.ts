#!/usr/bin/env bun
// foundry — the CLI (E6 foundry-jkb; E8 foundry-y0i `check --url`; E9 foundry-sdm `add`, ./add.ts). Shapes per
// e2e/helpers/CONTRACT.md § CLI:
//
//   foundry import <file.md> -o <out.foundry.json>
//   foundry export <bundle.foundry.json> --out <dir> [--include-unset]
//   foundry check <file.md | file.foundry.json>
//   foundry check --url <u> --bundle <f> [--scope <sel>] [--states] [--min-usage n] [--max-offtoken n] [--json]
//     (without --bundle, the studio URL's own ?bundle=<preset | /abs/path.foundry.json> is the bundle)
//   foundry add <item | url> [--patch] [--root <dir>]
//
// Exit codes: 0 = done / nothing flagged; 1 = something flagged (contrast failures, off-token values, state
// mismatches, a threshold missed), the input is invalid, or an add failed (nothing added); 2 = usage error or a
// check that cannot run.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import * as engine from "@foundry/engine";
import type { Bundle } from "@foundry/engine";

const USAGE = `foundry — theme exports and checks (Foundry v1)

  foundry import <file.md> -o <out.foundry.json>
      Import a DESIGN.md into a bundle; prints the import report.
  foundry export <bundle.foundry.json> --out <dir> [--include-unset]
      Write <dir>/design/: DESIGN.md, fonts.css, theme.css, tailwind.css, tokens.json, HANDOFF.md,
      LICENSES.md, bundle.foundry.json and registry/ (shadcn registry items). If <dir> is itself a
      folder named "design", the files go straight into it.
  foundry check <file.md | file.foundry.json>
      The import report (for .md) and the contrast failures; exits 1 when there are any.
  foundry check --url <url> --bundle <file> [--scope <selector>] [--states]
                [--min-usage <0..1>] [--max-offtoken <n>] [--json]
      Audit a running page against a bundle: off-token colour / radius / border-width / font-family
      values in scope, the share of the bundle's tokens in use, and (--states) hover and focus on
      buttons, inputs, list items and chips compared to INTERACTION_TABLES for the bundle's behaviors.
      --bundle may be left out when the URL names its bundle (the studio's ?bundle=<preset or path>).
  foundry add <@name/item | registry item URL | item.json> [--patch] [--root <dir>]
      Install one shadcn registry item into packages/catalog with the shadcn CLI (the Base UI style when the
      registry publishes one), run the token-discipline check on it, and record it: a docs/registries.md row, the
      catalog entry the registry export ships and a kitchen-sink entry under its source's group. Prints
      installed:, flavor:, flagged:, manifest: and sink:. --patch converts every single literal colour to the
      nearest role, and a painted gradient's colour stops map onto the chart roles in order (chart-1 … chart-5);
      color-mix() over a literal and a colour inside an inline SVG or data-URI string cannot be patched and fail
      the add. Any failure leaves packages/catalog and docs/registries.md as they were (exit 1).
      --root is the Foundry checkout to add into (default: the one containing the current directory).
`;

class UsageError extends Error {}

interface Parsed {
  positionals: string[];
  flags: Map<string, string | true>;
}

/** `--name value`, `--name=value`, `-o value` and boolean flags; the rest are positionals. */
function parseArgs(argv: string[], booleans: ReadonlySet<string>): Parsed {
  const positionals: string[] = [];
  const flags = new Map<string, string | true>();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    const long = /^--([^=]+)(?:=(.*))?$/.exec(a);
    const short = /^-([a-zA-Z])$/.exec(a);
    if (long || short) {
      const name = long ? long[1]! : short![1]!;
      if (long && long[2] !== undefined) flags.set(name, long[2]);
      else if (booleans.has(name)) flags.set(name, true);
      else {
        const v = argv[i + 1];
        if (v === undefined) throw new UsageError(`${a} needs a value`);
        flags.set(name, v);
        i++;
      }
      continue;
    }
    positionals.push(a);
  }
  return { positionals, flags };
}

const flagStr = (p: Parsed, ...names: string[]) => {
  for (const n of names) {
    const v = p.flags.get(n);
    if (typeof v === "string") return v;
  }
  return undefined;
};

const out = (s = "") => process.stdout.write(`${s}\n`);
const err = (s = "") => process.stderr.write(`${s}\n`);

function readText(file: string): string {
  if (!existsSync(file)) throw new UsageError(`no file at ${file}`);
  return readFileSync(file, "utf8");
}

/** A bundle file (`*.foundry.json`, JSON.stringify(bundle)), validated. */
export function readBundle(file: string): Bundle {
  let data: unknown;
  try {
    data = JSON.parse(readText(file));
  } catch (e) {
    if (e instanceof UsageError) throw e;
    throw new UsageError(`${file} is not JSON: ${(e as Error).message}`);
  }
  const v = engine.validateBundle(data);
  if (!v.ok) {
    const lines = [...v.missing.map((m) => `missing ${m}`), ...v.errors];
    throw new UsageError(`${file} is not a valid bundle:\n  ${lines.slice(0, 20).join("\n  ")}${lines.length > 20 ? `\n  … ${lines.length - 20} more` : ""}`);
  }
  return data as Bundle;
}

// ---------------------------------------------------------------------------------------------------------------
// import
// ---------------------------------------------------------------------------------------------------------------

type ImportReport = ReturnType<typeof engine.importDesignMd>["report"];

function printImportReport(file: string, r: ImportReport, write: (s?: string) => void) {
  write(`Import report — ${file}`);
  write(`  mapped: ${r.mapped.length}`);
  for (const m of r.mapped) write(`    ${m.name} → ${m.role} ${m.value}`);
  write(`  unmapped (kept as custom tokens): ${r.unmapped.length}`);
  for (const u of r.unmapped) write(`    ${u.name} ${u.value}${u.note ? ` — ${u.note}` : ""}`);
  write(`  undefined references: ${r.undefinedReferences.length}`);
  for (const u of r.undefinedReferences) write(`    ${u} (referenced, undefined)`);
  write(`  rules: ${r.rules.length}`);
  write(`  warnings: ${r.warnings.length}`);
  for (const w of r.warnings) write(`    ${w.message}`);
  if (r.errors.length) {
    write(`  errors: ${r.errors.length}`);
    for (const e of r.errors) write(`    ${e}`);
  }
}

function cmdImport(argv: string[]): number {
  const p = parseArgs(argv, new Set());
  const file = p.positionals[0];
  const dest = flagStr(p, "o", "out", "output");
  if (!file || !dest) throw new UsageError("usage: foundry import <file.md> -o <out.foundry.json>");
  const r = engine.importDesignMd(readText(file));
  printImportReport(file, r.report, err);
  if (!r.bundle || r.report.errors.length) {
    err(`foundry import: ${file} did not import (see errors above); nothing written.`);
    return 1;
  }
  // The import defines only the roles its source states; the file holds a complete bundle, the rest filled
  // from the schema's fallbacks (the studio stores an import the same way), so `foundry export` of it is whole.
  const bundle = engine.fillRoles(r.bundle);
  const filled = Object.keys(bundle.modes.light.roles).length - Object.keys(r.bundle.modes.light.roles).length;
  mkdirSync(dirname(resolve(dest)), { recursive: true });
  writeFileSync(dest, JSON.stringify(bundle));
  out(`wrote ${dest} (${bundle.name})${filled > 0 ? `; ${filled} roles the source does not state follow their fallbacks` : ""}`);
  return 0;
}

// ---------------------------------------------------------------------------------------------------------------
// export
// ---------------------------------------------------------------------------------------------------------------

function cmdExport(argv: string[]): number {
  const p = parseArgs(argv, new Set(["include-unset"]));
  const file = p.positionals[0];
  const dir = flagStr(p, "out", "o");
  if (!file || !dir) throw new UsageError("usage: foundry export <bundle.foundry.json> --out <dir> [--include-unset]");
  const bundle = readBundle(file);
  const includeUnset = p.flags.get("include-unset") === true;
  const files: Record<string, string> = { ...engine.exportFiles(bundle, { includeUnset }), ...engine.exportRegistry(bundle) };
  // `--out design/` means "into the project's design folder" (CONTRACT § CLI); otherwise --out is its parent.
  const target = resolve(dir);
  const root = basename(target) === "design" ? dirname(target) : target;
  const registryDir = join(root, engine.REGISTRY_DIR);
  // design/registry/ is generated: items no longer in the catalog are removed, so `shadcn add design/registry/*.json`
  // never installs a stale one.
  const stale = existsSync(registryDir)
    ? readdirSync(registryDir).filter((f) => f.endsWith(".json") && !(`${engine.REGISTRY_DIR}${f}` in files))
    : [];
  for (const f of stale) rmSync(join(registryDir, f));
  for (const [path, text] of Object.entries(files)) {
    const abs = join(root, path);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, text);
  }
  const registry = Object.keys(files).filter((f) => f.startsWith(engine.REGISTRY_DIR)).length;
  out(`wrote ${join(root, "design")}/ for ${bundle.name}: ${Object.keys(files).length - registry} files and registry/ (${registry} files)`);
  if (stale.length) out(`removed stale registry items: ${stale.join(", ")}`);
  if (bundle.modes.dark.unset && !includeUnset) out("dark is unset and not exported; use --include-unset");
  return 0;
}

// ---------------------------------------------------------------------------------------------------------------
// check (a file)
// ---------------------------------------------------------------------------------------------------------------

interface ContrastPairLike {
  mode: string;
  fg: string;
  bg: string;
  fgValue: string;
  bgValue: string;
  ratio: number;
  threshold: number;
  kind: string;
  pass: boolean;
  group?: string;
  state?: string;
}

function cmdCheckFile(file: string): number {
  let bundle: Bundle | undefined;
  let failed = false;
  if (/\.md$/i.test(file)) {
    const r = engine.importDesignMd(readText(file));
    printImportReport(file, r.report, out);
    if (!r.bundle || r.report.errors.length) {
      out("");
      out(`${file} did not import; nothing to check for contrast.`);
      return 1;
    }
    bundle = engine.fillRoles(r.bundle);
  } else {
    bundle = readBundle(file);
    out(`Bundle — ${file}: ${bundle.name}`);
  }
  out("");
  const check = (engine as Record<string, unknown>).checkContrast as
    | ((b: Bundle) => { pairs: ContrastPairLike[]; skipped: { mode: string; reason: string }[] })
    | undefined;
  if (typeof check !== "function") {
    out("Contrast: not checked. The contrast engine (E5, foundry-mwo, phase 4) is not built into @foundry/engine yet.");
    return 2;
  }
  const report = check(bundle);
  const failing = report.pairs.filter((pr) => !pr.pass);
  out(`Contrast — ${failing.length} failing of ${report.pairs.length} pairs (WCAG 2.2: 4.5 text, 3.0 large text and UI)`);
  for (const pr of failing)
    out(`  FAIL  ${pr.mode}  ${pr.state ? `${pr.state}  ` : ""}${pr.fg} ${pr.fgValue} on ${pr.bg} ${pr.bgValue}  ${pr.ratio.toFixed(2)} < ${pr.threshold} (${pr.kind})`);
  for (const s of report.skipped) out(`  skipped ${s.mode}: ${s.reason}`);
  if (failing.length) failed = true;
  return failed ? 1 : 0;
}

// ---------------------------------------------------------------------------------------------------------------
// dispatch
// ---------------------------------------------------------------------------------------------------------------

/**
 * The bundle a page audit compares against: --bundle <file>, or, without it, the studio URL's own
 * `?bundle=<neutral|rawblock|voicebox|/abs/path.foundry.json>` (U1 AC 9), so `foundry check --url
 * http://localhost:5190/?bundle=rawblock` audits the studio against the preset it shows.
 */
function bundleForAudit(url: string, file: string | undefined): Bundle {
  if (file) return readBundle(file);
  let param: string | null = null;
  try {
    param = new URL(url).searchParams.get("bundle");
  } catch {
    throw new UsageError(`"${url}" is not a URL`);
  }
  const presets = engine.presets as Record<string, Bundle>;
  if (param && param in presets) return presets[param]!;
  if (param && param.startsWith("/") && param.endsWith(".foundry.json")) return readBundle(param);
  throw new UsageError(
    "usage: foundry check --url <url> --bundle <file> [--scope <selector>] [--states] [--min-usage n] [--max-offtoken n] [--json]\n" +
      "  (--bundle may be left out only when the URL names its bundle: ?bundle=<preset or /abs/path.foundry.json>)",
  );
}

async function cmdCheck(argv: string[]): Promise<number> {
  const p = parseArgs(argv, new Set(["states", "json"]));
  const url = flagStr(p, "url");
  if (url !== undefined) {
    const bundle = bundleForAudit(url, flagStr(p, "bundle"));
    const num = (name: string) => {
      const v = flagStr(p, name);
      if (v === undefined) return undefined;
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) throw new UsageError(`--${name} takes a number ≥ 0, not "${v}"`);
      return n;
    };
    const { runAudit } = await import("./audit.ts");
    return runAudit({
      url,
      bundle,
      scope: flagStr(p, "scope"),
      states: p.flags.get("states") === true,
      minUsage: num("min-usage"),
      maxOffToken: num("max-offtoken"),
      json: p.flags.get("json") === true,
    });
  }
  const file = p.positionals[0];
  if (!file) throw new UsageError("usage: foundry check <file.md | file.foundry.json>   or   foundry check --url <url> --bundle <file>");
  return cmdCheckFile(file);
}

async function cmdAdd(argv: string[]): Promise<number> {
  const p = parseArgs(argv, new Set(["patch"]));
  const item = p.positionals[0];
  if (!item || p.positionals.length > 1) throw new UsageError("usage: foundry add <@name/item | registry item URL | item.json> [--patch] [--root <dir>]");
  const { AddFailure, findRoot, runAdd } = await import("./add.ts");
  const rootFlag = flagStr(p, "root");
  const root = rootFlag ? resolve(rootFlag) : findRoot(process.cwd());
  if (!root) throw new UsageError("no Foundry checkout contains the current directory (packages/catalog/components.json); pass --root <dir>");
  try {
    return await runAdd({ item, patch: p.flags.get("patch") === true, root, out, err });
  } catch (e) {
    if (e instanceof AddFailure) {
      err(`foundry add: ${e.message}`);
      return 1;
    }
    throw e;
  }
}

export async function main(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  try {
    switch (cmd) {
      case "import":
        return cmdImport(rest);
      case "export":
        return cmdExport(rest);
      case "check":
        return await cmdCheck(rest);
      case "add":
        return await cmdAdd(rest);
      case undefined:
      case "help":
      case "-h":
      case "--help":
        (cmd === undefined ? err : out)(USAGE);
        return cmd === undefined ? 2 : 0;
      default:
        throw new UsageError(`unknown command "${cmd}"\n\n${USAGE}`);
    }
  } catch (e) {
    if (e instanceof UsageError) {
      err(`foundry ${cmd ?? ""}: ${e.message}`.trim());
      return 2;
    }
    throw e;
  }
}

if (import.meta.main) {
  const code = await main(process.argv.slice(2));
  process.exit(code);
}
