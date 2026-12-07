// The DESIGN.md document model shared by the exporter and the importer (E3; E2 builds on it).
//
// Sections follow the Google DESIGN.md spec as pinned (@google/design.md@0.3.0, spec-config.yaml `sections`):
// eight `##` sections in a fixed order, three of them with aliases. Foundry adds `## Agent Prompt Guide`
// after every other section and before a `## Changelog`, which stays last (PRD R5). Any other `##` heading
// is an unknown section: kept verbatim, after the spec sections, in source order.
//
// Prose: text Foundry writes from the bundle sits between GEN_OPEN and GEN_CLOSE (R5 "generated prose in
// markers"); everything else in a section is the source's own prose, kept verbatim. The importer drops the
// generated blocks, so bundle.prose holds only source text, keyed by heading text as written. The text
// between the H1 and the first `##` heading (a preamble) is kept under the key "" (PREAMBLE).

export const SPEC_SECTIONS: readonly { canonical: string; aliases: readonly string[] }[] = [
  { canonical: "Overview", aliases: ["Brand & Style"] },
  { canonical: "Colors", aliases: [] },
  { canonical: "Typography", aliases: [] },
  { canonical: "Layout", aliases: ["Layout & Spacing"] },
  { canonical: "Elevation & Depth", aliases: ["Elevation"] },
  { canonical: "Shapes", aliases: [] },
  { canonical: "Components", aliases: [] },
  { canonical: "Do's and Don'ts", aliases: [] },
];
export type SpecSection = "Overview" | "Colors" | "Typography" | "Layout" | "Elevation & Depth" | "Shapes" | "Components" | "Do's and Don'ts";

export const AGENT_PROMPT_GUIDE = "Agent Prompt Guide";
export const CHANGELOG = "Changelog";
/** bundle.prose key of the text between the H1 and the first `##` heading. */
export const PREAMBLE = "";

export const GEN_OPEN = "<!-- foundry:generated -->";
export const GEN_CLOSE = "<!-- /foundry:generated -->";

/** Heading comparison key: case, curly quotes and spacing ignored ("Do’s and Don’ts" = "Do's and Don'ts"). */
export const headingKey = (h: string) => h.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");

const BY_KEY = new Map<string, string>();
for (const s of SPEC_SECTIONS) for (const h of [s.canonical, ...s.aliases]) BY_KEY.set(headingKey(h), s.canonical);

/** The spec section a heading names (canonical name), or null for an unknown section. */
export function specSection(heading: string): SpecSection | null {
  return (BY_KEY.get(headingKey(heading)) as SpecSection | undefined) ?? null;
}

export const isAgentPromptGuide = (h: string) => headingKey(h) === headingKey(AGENT_PROMPT_GUIDE);
export const isChangelog = (h: string) => headingKey(h) === headingKey(CHANGELOG);

const FENCE = /^\s*(```|~~~)/;
const HR = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;

/** Section text as stored: leading blank lines and trailing blank or rule (`---`) lines removed. */
export function trimBody(lines: readonly string[]): string {
  const l = [...lines];
  while (l.length && l[0]!.trim() === "") l.shift();
  while (l.length && (l[l.length - 1]!.trim() === "" || HR.test(l[l.length - 1]!))) l.pop();
  return l.join("\n");
}

export interface DocSection {
  heading: string;
  /** Raw body lines (everything up to the next `##` heading). */
  lines: string[];
}

export interface ParsedDoc {
  /** The YAML between the opening and closing `---`, or null when the file has none. */
  frontMatter: string | null;
  /** The first `# ` heading before any `##` section. */
  title: string | null;
  /** Lines between the title and the first `##` section (the title line itself excluded). */
  preamble: string[];
  sections: DocSection[];
}

/** Split a DESIGN.md into front matter, title, preamble and `##` sections (fenced code respected). */
export function splitDoc(text: string): ParsedDoc {
  const src = text.replace(/\r\n?/g, "\n").replace(/^﻿/, "");
  let body = src;
  let frontMatter: string | null = null;
  if (src.startsWith("---\n")) {
    const lines = src.split("\n");
    const end = lines.findIndex((l, i) => i > 0 && (l === "---" || l === "..."));
    if (end > 0) {
      frontMatter = lines.slice(1, end).join("\n");
      body = lines.slice(end + 1).join("\n");
    }
  }
  let title: string | null = null;
  const preamble: string[] = [];
  const sections: DocSection[] = [];
  let fence = false;
  for (const line of body.split("\n")) {
    if (FENCE.test(line)) fence = !fence;
    if (!fence && /^## /.test(line)) {
      sections.push({ heading: line.slice(3).trim(), lines: [] });
      continue;
    }
    if (!fence && !sections.length && title === null && /^# /.test(line)) {
      title = line.slice(2).trim();
      continue;
    }
    if (sections.length) sections[sections.length - 1]!.lines.push(line);
    else preamble.push(line);
  }
  return { frontMatter, title, preamble, sections };
}

/**
 * A section's lines split into the source's own prose (generated blocks removed, trimmed) and the lines
 * inside generated blocks. An unclosed block runs to the end of the section.
 */
export function splitGenerated(lines: readonly string[]): { source: string; generated: string[]; hasGenerated: boolean } {
  const kept: string[] = [];
  const generated: string[] = [];
  let inGen = false;
  let hasGenerated = false;
  let justClosed = false;
  for (const line of lines) {
    const t = line.trim();
    if (!inGen && t === GEN_OPEN) {
      inGen = true;
      hasGenerated = true;
      continue;
    }
    if (inGen) {
      if (t === GEN_CLOSE) {
        inGen = false;
        justClosed = true;
      } else generated.push(line);
      continue;
    }
    // A blank line right after a removed block, following a blank line already kept, is the block's spacing.
    if (justClosed && t === "" && kept.length && kept[kept.length - 1]!.trim() === "") continue;
    justClosed = false;
    kept.push(line);
  }
  return { source: trimBody(kept), generated, hasGenerated };
}

/** Top-level list items (`1. …`, `- …`) outside fenced code, in order: the Do's and Don'ts rules. */
export function listItems(lines: readonly string[]): string[] {
  const out: string[] = [];
  let fence = false;
  for (const line of lines) {
    if (FENCE.test(line)) {
      fence = !fence;
      continue;
    }
    if (fence) continue;
    const m = /^(?:\d+[.)]|[-*+])\s+(.*\S)\s*$/.exec(line);
    if (m) out.push(m[1]!);
  }
  return out;
}
