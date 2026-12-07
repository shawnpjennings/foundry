// YAML for the DESIGN.md front matter (E3). Writing is done here, so the exported bytes are ours to fix:
// block style, two-space indent, keys and strings plain when every YAML reader (1.1 or 1.2) reads them back
// as the same string, double-quoted otherwise; numbers and booleans bare. Reading uses the `yaml` package,
// the parser the pinned Google DESIGN.md linter (@google/design.md@0.3.0) itself uses.
import { parse } from "yaml";

export type YamlValue = string | number | boolean | null | YamlValue[] | { [k: string]: YamlValue };

// Words of letters, digits and . _ / - separated by single spaces, starting with a letter or digit.
const PLAIN = /^[A-Za-z0-9][A-Za-z0-9._/-]*(?: [A-Za-z0-9._/-]+)*$/;
// Plain scalars a reader would type as something other than a string (YAML 1.1 and 1.2 core).
const RESERVED = /^(?:true|false|yes|no|on|off|y|n|null|~)$/i;
const NUMERIC = /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?(?:[eE][-+]?[0-9]+)?$/;
const OTHER_TYPED = /^(?:0x|0o|0b)|^\d{4}-\d\d?-\d\d?|^[-+]?\.(?:inf|nan)$/i;

/** A string as a YAML scalar: plain when that reads back as the same string, else JSON-style double quotes. */
export function yamlString(s: string): string {
  if (PLAIN.test(s) && !RESERVED.test(s) && !NUMERIC.test(s) && !OTHER_TYPED.test(s)) return s;
  return JSON.stringify(s);
}

function scalar(v: YamlValue): string | null {
  if (v === null) return "null";
  if (typeof v === "string") return yamlString(v);
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : JSON.stringify(String(v));
  if (typeof v === "boolean") return v ? "true" : "false";
  if (Array.isArray(v)) return v.length ? null : "[]";
  return Object.keys(v).length ? null : "{}";
}

function lines(v: YamlValue, indent: string): string[] {
  const out: string[] = [];
  if (Array.isArray(v)) {
    for (const item of v) {
      const s = scalar(item);
      if (s !== null) out.push(`${indent}- ${s}`);
      else {
        const inner = lines(item, `${indent}  `);
        out.push(`${indent}- ${inner[0]!.slice(indent.length + 2)}`, ...inner.slice(1));
      }
    }
    return out;
  }
  for (const [k, item] of Object.entries(v as Record<string, YamlValue>)) {
    const key = yamlString(k);
    const s = scalar(item);
    if (s !== null) out.push(`${indent}${key}: ${s}`);
    else out.push(`${indent}${key}:`, ...lines(item, `${indent}  `));
  }
  return out;
}

/** A mapping as block-style YAML lines (no trailing newline). */
export function toYaml(doc: Record<string, YamlValue>): string {
  return lines(doc, "").join("\n");
}

/** Parse YAML text; throws with the parser's message on a syntax error. */
export function parseYaml(text: string): unknown {
  return parse(text);
}
