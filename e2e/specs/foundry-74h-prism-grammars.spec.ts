// foundry-74h — the Registries gallery downloads only the Prism grammars its Prism blocks show (BROWSER PASS).
// Codifies the acceptance criteria of foundry-74h:
//   BROWSER PASS — id-named spec: on the Registries gallery (?bundle=<preset>&view=registries), the refractor (Prism)
//                  grammars downloaded are only the languages its Prism-highlighted blocks show (downloads measured as
//                  foundry-p8c's grammar spec measures them)
//   1. The assistant-ui syntax-highlighter still highlights its blocks in the theme's code roles (no console errors).
// 2026-10-11 (the owner 2026-10-11: the gallery's highlighter specimen shows a python block,
// so the item's two registered grammars, tsx and python, are both shown).
//
// Downloads are measured as e2e/specs/foundry-p8c-grammars.spec.ts measures them (decision 27: "load" = downloaded):
// every JS response from the studio, its modules read from esbuild's `// <path>` comments in a pre-bundle, else its URL.
// A Prism language is downloaded when its react-syntax-highlighter entry (`react-syntax-highlighter/dist/esm/languages/
// prism/<lang>.js`, what the item registers) is; the refractor grammar modules downloaded with it are its own
// dependency closure (refractor's tsx is built by extending jsx and typescript, which extend javascript, clike, markup),
// read from refractor's lang files' imports, so they are not extra languages. So, per preset:
//   (a) the Prism entries downloaded = the languages the Prism blocks show (`language-<x>` on a <code> holding Prism
//       `.token` spans), as sets;
//   (b) every refractor grammar module downloaded is in the dependency closure of the languages shown.
// AC 1: every Prism block in the syntax-highlighter specimen has tokens in both panes, a token's colour is not the code
// foreground everywhere (the code roles reach the tokens, checked on Neutral, whose roles are coloured), no console error.
import { test, expect, type Page } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { waitForSink } from "../helpers/sink";
import { repoRoot } from "../helpers/studio";

test.describe.configure({ mode: "default" });

const STUDIO = "http://localhost:5190";
const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const RSH_PRISM = /react-syntax-highlighter\/dist\/esm\/languages\/prism\/([\w-]+)\.js$/;
const REFRACTOR = /refractor\/lang\/([\w-]+)\.js$/;

function modulesOf(url: string, body: string): string[] {
  const path = decodeURIComponent(new URL(url).pathname);
  if (!path.includes("/.vite/deps/")) return [path];
  return [...body.matchAll(/^\/\/ (\S+\.[cm]?[jt]sx?)$/gm)].map((m) => m[1]!);
}

/** refractor's lang dir and each grammar's direct dependencies (its `import … from './<x>.js'`). */
function refractorDeps(): Map<string, string[]> {
  const bun = join(repoRoot, "node_modules", ".bun");
  const dir = existsSync(bun) ? readdirSync(bun).find((d) => /^refractor@/.test(d)) : undefined;
  const lang = dir ? join(bun, dir, "node_modules", "refractor", "lang") : join(repoRoot, "node_modules", "refractor", "lang");
  const out = new Map<string, string[]>();
  for (const f of readdirSync(lang)) {
    if (!f.endsWith(".js")) continue;
    const src = readFileSync(join(lang, f), "utf8");
    out.set(f.replace(/\.js$/, ""), [...src.matchAll(/from '\.\/([\w-]+)\.js'/g)].map((m) => m[1]!));
  }
  return out;
}

function closure(langs: string[], deps: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const visit = (l: string) => { if (seen.has(l)) return; seen.add(l); for (const d of deps.get(l) ?? []) visit(d); };
  langs.forEach(visit);
  return seen;
}

interface Reading { entries: string[]; refractor: string[]; shown: string[]; blocks: { pane: string; lang: string; tokens: number; coloured: number }[]; errors: string[] }

async function read(page: Page, preset: string): Promise<Reading> {
  const pending: Promise<void>[] = [];
  const entries = new Set<string>();
  const refractor = new Set<string>();
  const errors: string[] = [];
  let lastResponse = Date.now();
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    lastResponse = Date.now();
    const url = r.url();
    if (!url.startsWith(STUDIO)) return;
    const type = r.headers()["content-type"] ?? "";
    if (!/javascript|typescript/.test(type) && !/\.(m?js|tsx?)(\?|$)/.test(url)) return;
    pending.push(r.body().then((b) => {
      for (const m of modulesOf(url, b.toString("utf8"))) {
        const e = RSH_PRISM.exec(m);
        if (e) entries.add(e[1]!);
        const g = REFRACTOR.exec(m);
        if (g) refractor.add(g[1]!);
      }
    }, () => { /* no body: nothing downloaded */ }));
  });
  await page.goto(`/?bundle=${preset}&view=registries`);
  await waitForSink(page, 4 * 60_000);
  for (const t0 = Date.now(); Date.now() - lastResponse < 3_000 && Date.now() - t0 < 60_000; ) await page.waitForTimeout(250);
  await Promise.allSettled(pending);
  const seen = await page.evaluate(() => {
    const shown: string[] = [];
    const blocks: { pane: string; lang: string; tokens: number; coloured: number }[] = [];
    for (const m of ["light", "dark"]) {
      const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
      if (!pane) continue;
      for (const code of Array.from(pane.querySelectorAll('code[class*="language-"]'))) {
        const tokens = Array.from(code.querySelectorAll(".token"));
        if (!tokens.length) continue; // not Prism (Shiki and highlight.js mark tokens otherwise)
        const lang = Array.from(code.classList).find((c) => c.startsWith("language-"))!.slice("language-".length);
        shown.push(lang);
        const base = getComputedStyle(code).color;
        const inSpecimen = !!code.closest('[data-testid="foundry-aui-syntax-highlighter"]');
        if (inSpecimen) blocks.push({ pane: m, lang, tokens: tokens.length, coloured: tokens.filter((t) => getComputedStyle(t).color !== base).length });
      }
    }
    return { shown: [...new Set(shown)], blocks };
  });
  return { entries: [...entries].sort(), refractor: [...refractor].sort(), shown: seen.shown.sort(), blocks: seen.blocks, errors };
}

const deps = refractorDeps();

for (const preset of PRESETS) {
  test(`${preset}: Prism grammars downloaded are the languages the Prism blocks show; the highlighter highlights in both panes, no console errors`, async ({ browser }) => {
    test.setTimeout(6 * 60_000);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const r = await read(page, preset);
    await page.close();
    console.log(`foundry-74h ${preset}: Prism entries downloaded: ${r.entries.join(", ") || "none"}; refractor modules: ${r.refractor.join(", ") || "none"}; Prism blocks show: ${r.shown.join(", ") || "none"}; specimen blocks: ${JSON.stringify(r.blocks)}`);
    expect(r.entries, `${preset}: Prism languages downloaded = languages shown`).toEqual(r.shown);
    const allowed = closure(r.shown, deps);
    expect(r.refractor.filter((g) => !allowed.has(g)), `${preset}: refractor grammars downloaded outside the shown languages' own dependencies`).toEqual([]);
    // AC 1: the specimen's blocks are highlighted in both panes.
    for (const pane of ["light", "dark"]) {
      const mine = r.blocks.filter((b) => b.pane === pane);
      expect(mine.map((b) => b.lang).sort(), `${preset} ${pane}: the specimen's Prism blocks`).toEqual(["python", "tsx"]);
      for (const b of mine) expect(b.tokens, `${preset} ${pane} ${b.lang}: Prism tokens`).toBeGreaterThan(0);
      if (preset === "neutral") for (const b of mine) expect(b.coloured, `${preset} ${pane} ${b.lang}: tokens in a code role other than the code foreground`).toBeGreaterThan(0);
    }
    expect(r.errors, `${preset}: console errors`).toEqual([]);
  });
}
