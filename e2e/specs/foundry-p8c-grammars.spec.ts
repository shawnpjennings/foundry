// foundry-p8c — the studio downloads only the grammars the sink shows (the CODE PASS line's grammar clause).
// Codifies the acceptance criteria of foundry-p8c:
//   CODE PASS — cold server first answer measured and reported per registry slice; lowlight/Shiki load only the
//               languages the sink shows
//   1. A budget for the cold server answer, set by the owner.
// The cold-answer half and item 1 (the owner's budget, decision 25) are cli/test/foundry-p8c-cold-answer.test.ts (batch 8).
// This spec is the grammar clause, which batch 8 left as a question for the owner.
//
// 2026-10-10. decision 27 (2026-10-07): "'load' means
// downloaded. Shiki already fetches only its 3 grammars. Product fix: lowlight from its core entry with only the grammar
// the sink shows (TypeScript) registered, dropping the 1.37 MB all-grammars chunk." (8ef2037: the studio pre-bundles
// lowlight 3 with `common` = TypeScript alone, apps/studio/vite.config.ts `lowlightTypeScriptOnly`.)
//
// Measured in a real browser on the Registries gallery (`?bundle=rawblock&view=registries`, the view whose items carry
// the code blocks), as a person opens it: every response from the studio is recorded with its body; the gallery is
// read once both panes are data-sink="complete" and the network is idle. A response is the module its URL names, or,
// for a Vite dependency pre-bundle (`/node_modules/.vite/deps/…`), every module it carries (esbuild's `// <path>`
// comment above each one). A highlight.js grammar is a module `highlight.js@<version>/…/(lib|es)/languages/<name>.js`;
// a Shiki grammar is `@shikijs/langs/dist/<name>.mjs`.
//   - lowlight: what the sink shows is read from the page: every code block highlighted with highlight.js's classes
//     (`hljs-*` spans) in either pane, its language from its `language-<x>` class, resolved to a highlight.js grammar by
//     the grammar's file name or its `aliases` (`ts` → typescript). One test per lowlight installed in node_modules,
//     each held to the grammars of the highlight.js it depends on: lowlight 3.3.0 → highlight.js 11 (Kibo UI's editor,
//     TipTap's code block, shows one TypeScript block), lowlight 1.20.0 → highlight.js 10 (react-syntax-highlighter's
//     default highlighter, which no gallery item renders). Every grammar downloaded must be one the sink shows.
//   - Shiki: its blocks (`pre.shiki`) carry no language on the page, so what they show is named here from their
//     specimens: tsx and css (Kibo UI's code block: theme-switch.tsx, tokens.css), typescript and css (assistant-ui's
//     Shiki highlighter: a `ts` block and a css block). The page must show those Shiki blocks (both figures, both
//     panes), and the Shiki grammars downloaded must be exactly those three.
// Read only: nothing is clicked or typed.
//
// EXPECTED RED until a product fix (new bead, discovered from foundry-p8c): on HEAD 8622fab
// (2026-10-10) lowlight 3 downloads only typescript (25 KB pre-bundle) and Shiki exactly tsx, typescript and css, but
// lowlight 1.20.0 brings every highlight.js 10.7.3 grammar (~190) into the gallery's downloads: the catalog's
// assistant-ui syntax-highlighter imports `PrismLight` from react-syntax-highlighter's main entry, whose pre-bundle
// re-exports its default highlighter (lowlight 1, all of highlight.js) and its full Prism build (refractor, every
// Prism grammar). 8ef2037 left lowlight 1.x alone on purpose; decision 27 names lowlight without a version.
import { test, expect, type Page } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { waitForSink } from "../helpers/sink";
import { repoRoot } from "../helpers/studio";

// One gallery load (beforeAll) read by every test, in order, in one worker; a failing test does not skip the others.
// The Shiki test and the newest lowlight run first, so a red lowlight 1 (last) costs no second load.
test.describe.configure({ mode: "default" });

const STUDIO = "http://localhost:5190";
/** What the gallery's Shiki blocks show (see the header): grammar → where. */
const SHIKI_SHOWN: Record<string, string> = {
  tsx: "Kibo UI's code block (theme-switch.tsx)",
  typescript: "assistant-ui's Shiki highlighter (its ts block)",
  css: "Kibo UI's code block (tokens.css) and assistant-ui's Shiki highlighter",
};
/** The gallery figures (by their caption's registry label) that hold the Shiki blocks. */
const SHIKI_FIGURES = ["@kibo-ui/code-block", "shiki-highlighter"];

interface Download { url: string; bytes: number; modules: string[] }
const HLJS = /highlight\.js@([\d.]+)\/node_modules\/highlight\.js\/(?:lib|es)\/languages\/([\w.-]+?)(?:\.js)?\.js$/;
const SHIKI = /@shikijs\/langs\/dist\/([\w.-]+)\.mjs$/;

let downloads: Download[] = [];
let hljsShown: string[] = []; // `language-<x>` classes of highlight.js-highlighted blocks
let shikiBlocks: Record<string, number> = {}; // "<pane> <figure label>" → pre.shiki count

/** The modules a response carries: a pre-bundle's `// <path>` comments, else its own URL path. */
function modulesOf(url: string, body: string): string[] {
  const path = decodeURIComponent(new URL(url).pathname);
  if (!path.includes("/.vite/deps/")) return [path];
  return [...body.matchAll(/^\/\/ (\S+\.[cm]?[jt]sx?)$/gm)].map((m) => m[1]!);
}

/** Installed lowlight versions and the highlight.js major each depends on. */
function lowlights(): { version: string; hljsMajor: string }[] {
  const dirs = [join(repoRoot, "node_modules", "lowlight")];
  const bun = join(repoRoot, "node_modules", ".bun");
  if (existsSync(bun)) for (const d of readdirSync(bun)) if (/^lowlight@/.test(d)) dirs.push(join(bun, d, "node_modules", "lowlight"));
  const out = new Map<string, string>();
  for (const d of dirs) {
    const pj = join(d, "package.json");
    if (!existsSync(pj)) continue;
    const p = JSON.parse(readFileSync(pj, "utf8")) as { version: string; dependencies?: Record<string, string> };
    const range = p.dependencies?.["highlight.js"] ?? "";
    out.set(p.version, /(\d+)/.exec(range)?.[1] ?? "?");
  }
  return [...out].map(([version, hljsMajor]) => ({ version, hljsMajor }));
}

/** highlight.js's grammar names (file names) for one major version, with their aliases. */
function hljsGrammars(major: string): Map<string, string[]> {
  const bun = join(repoRoot, "node_modules", ".bun");
  const dir = existsSync(bun) ? readdirSync(bun).find((d) => d.startsWith(`highlight.js@${major}.`)) : undefined;
  const langs = dir ? join(bun, dir, "node_modules", "highlight.js", "lib", "languages") : join(repoRoot, "node_modules", "highlight.js", "lib", "languages");
  const out = new Map<string, string[]>();
  if (!existsSync(langs)) return out;
  for (const f of readdirSync(langs)) {
    if (!/^[\w-]+\.js$/.test(f)) continue;
    const src = readFileSync(join(langs, f), "utf8");
    const aliases = [...src.matchAll(/aliases:\s*\[([^\]]*)\]/g)].flatMap((m) => [...m[1]!.matchAll(/['"]([\w.+-]+)['"]/g)].map((a) => a[1]!));
    out.set(f.replace(/\.js$/, ""), aliases);
  }
  return out;
}

/** The highlight.js grammar(s) a `language-<x>` class names: the grammar called x, else those listing x as an alias. */
function resolve(x: string, grammars: Map<string, string[]>): string[] {
  if (grammars.has(x)) return [x];
  return [...grammars].filter(([, a]) => a.includes(x)).map(([g]) => g);
}

const kb = (n: number) => `${Math.round(n / 1024)} KB`;

test.beforeAll(async ({ browser }) => {
  test.setTimeout(6 * 60_000);
  const page: Page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pending: Promise<void>[] = [];
  let lastResponse = Date.now();
  page.on("response", (r) => {
    lastResponse = Date.now();
    const url = r.url();
    if (!url.startsWith(STUDIO)) return;
    const type = r.headers()["content-type"] ?? "";
    if (!/javascript|typescript/.test(type) && !/\.(m?js|tsx?)(\?|$)/.test(url)) return;
    pending.push(
      r.body().then(
        (b) => { downloads.push({ url, bytes: b.length, modules: modulesOf(url, b.toString("utf8")) }); },
        () => { /* a response without a body (redirect, aborted): nothing downloaded */ },
      ),
    );
  });
  await page.goto(`/?bundle=rawblock&view=registries`);
  await waitForSink(page, 4 * 60_000);
  // Highlighting finishes after a block mounts (Shiki loads its grammar, then paints): wait until no response has
  // arrived for 3 s (at most 60 s).
  for (const t0 = Date.now(); Date.now() - lastResponse < 3_000 && Date.now() - t0 < 60_000; ) await page.waitForTimeout(250);
  await Promise.allSettled(pending);
  const seen = await page.evaluate((figs) => {
    const langs: string[] = [];
    const shiki: Record<string, number> = {};
    for (const m of ["light", "dark"]) {
      const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
      if (!pane) continue;
      for (const code of Array.from(pane.querySelectorAll('code[class*="language-"]'))) {
        if (!code.querySelector('[class^="hljs-"], [class*=" hljs-"]')) continue; // highlighted by highlight.js
        for (const c of Array.from(code.classList)) if (c.startsWith("language-")) langs.push(c.slice("language-".length));
      }
      for (const fig of Array.from(pane.querySelectorAll("figure"))) {
        const label = (fig.querySelector("figcaption code")?.textContent ?? "").trim();
        const hit = figs.find((f) => label === f || label.split(/\s*·\s*/).includes(f));
        if (hit) shiki[`${m} ${hit}`] = (shiki[`${m} ${hit}`] ?? 0) + fig.querySelectorAll("pre.shiki").length;
      }
    }
    return { langs, shiki };
  }, SHIKI_FIGURES);
  hljsShown = [...new Set(seen.langs)];
  shikiBlocks = seen.shiki;
  await page.close();
  console.log(`foundry-p8c grammars: ${downloads.length} JS responses (${kb(downloads.reduce((a, d) => a + d.bytes, 0))}); highlight.js blocks show: ${hljsShown.join(", ") || "none"}; Shiki blocks: ${JSON.stringify(shikiBlocks)}`);
});

test("Shiki: the gallery shows its Shiki blocks and downloads exactly their grammars (tsx, typescript, css)", () => {
  expect(downloads.length, "responses recorded").toBeGreaterThan(0);
  for (const m of ["light", "dark"]) for (const f of SHIKI_FIGURES) expect(shikiBlocks[`${m} ${f}`] ?? 0, `${m} pane: Shiki blocks in the ${f} figure`).toBeGreaterThan(0);
  const got = new Map<string, number>();
  for (const d of downloads)
    for (const m of d.modules) {
      const hit = SHIKI.exec(m);
      if (hit) got.set(hit[1]!, (got.get(hit[1]!) ?? 0) + d.bytes);
    }
  console.log(`foundry-p8c: Shiki grammars downloaded: ${[...got].map(([g, b]) => `${g} (${kb(b)})`).join(", ") || "none"}`);
  expect([...got.keys()].sort(), `Shiki grammars downloaded vs shown (${Object.entries(SHIKI_SHOWN).map(([g, w]) => `${g}: ${w}`).join("; ")})`).toEqual(Object.keys(SHIKI_SHOWN).sort());
});

for (const ll of lowlights().sort((a, b) => Number(b.hljsMajor) - Number(a.hljsMajor))) {
  test(`lowlight ${ll.version} (highlight.js ${ll.hljsMajor}): the gallery downloads only the grammars its highlight.js blocks show`, () => {
    expect(downloads.length, "responses recorded").toBeGreaterThan(0);
    const grammars = hljsGrammars(ll.hljsMajor);
    expect(grammars.size, `highlight.js ${ll.hljsMajor}'s grammar files in node_modules`).toBeGreaterThan(0);
    const allowed = new Set(hljsShown.flatMap((x) => resolve(x, grammars)));
    const got = new Map<string, Download[]>();
    for (const d of downloads)
      for (const m of d.modules) {
        const hit = HLJS.exec(m);
        if (hit && hit[1]!.split(".")[0] === ll.hljsMajor) got.set(hit[2]!, [...(got.get(hit[2]!) ?? []), d]);
      }
    const extra = [...got.keys()].filter((g) => !allowed.has(g)).sort();
    const responses = new Set([...got.values()].flat());
    console.log(`foundry-p8c: lowlight ${ll.version}: ${got.size} highlight.js ${ll.hljsMajor} grammars downloaded in ${responses.size} responses (${kb([...responses].reduce((a, d) => a + d.bytes, 0))}); shown: ${[...allowed].join(", ") || "none"}; not shown: ${extra.length}`);
    expect(extra, `highlight.js ${ll.hljsMajor} grammars downloaded that no block shows (${extra.length}; shown: ${[...allowed].join(", ") || "none"})`).toEqual([]);
  });
}
